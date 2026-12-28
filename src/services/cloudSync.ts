import { PROGRESS_UPDATED_EVENT, notifyProgressUpdated, normalizeProgress, storageService } from './storage';
import { mergeProgress } from '../utils/mergeProgress';
import type { UserProgress } from '../types';

const API_KEY = import.meta.env.VITE_API_KEY?.trim();

export const isCloudConfigured = Boolean(API_KEY);

export type SyncStatus = 'disabled' | 'signed-out' | 'syncing' | 'synced' | 'error';

export interface SyncSnapshot {
  configured: boolean;
  status: SyncStatus;
  lastSyncedAt: string | null;
  error: string | null;
}

let state: SyncSnapshot = {
  configured: isCloudConfigured,
  status: isCloudConfigured ? 'signed-out' : 'disabled',
  lastSyncedAt: null,
  error: null,
};

const listeners = new Set<() => void>();
let initialized = false;
let inFlight = false;
let pendingRerun = false;
let pushTimer: number | null = null;

function emit(): void {
  listeners.forEach((listener) => listener());
}

export function getSyncSnapshot(): SyncSnapshot {
  return state;
}

export function subscribeSync(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function setStatus(status: SyncStatus, error: string | null = null): void {
  // Trả về object mới để useSyncExternalStore phát hiện thay đổi và re-render.
  state = { ...state, status, error };
  emit();
}

export function translateSyncError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('401') || lower.includes('invalid api key')) {
    return 'API key không hợp lệ. Kiểm tra API_KEY trên server và VITE_API_KEY ở frontend cho khớp nhau.';
  }
  if (lower.includes('failed to fetch') || lower.includes('networkerror') || lower.includes('404')) {
    return 'Không kết nối được tới /api/v1/progress. Hãy chạy server NestJS trước hoặc kiểm tra cấu hình proxy/deploy.';
  }
  if (lower.includes('500') || lower.includes('database')) {
    return 'Server không ghi được vào database. Kiểm tra DATABASE_URL và bảng user_progress.';
  }
  return message;
}

/**
 * Gửi tiến độ hiện tại lên NestJS API; server gộp với dữ liệu trong DB rồi trả về bản gộp.
 * Vẫn ghi localStorage trước nên học offline không bị gián đoạn.
 */
export async function syncNow(): Promise<void> {
  if (!isCloudConfigured) return;
  if (inFlight) {
    pendingRerun = true;
    return;
  }
  if (pushTimer !== null) {
    window.clearTimeout(pushTimer);
    pushTimer = null;
  }

  inFlight = true;
  setStatus('syncing');
  try {
    const response = await fetch('/api/v1/progress/merge', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': API_KEY ?? '',
      },
      body: JSON.stringify(storageService.getProgress()),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      throw new Error(detail || `HTTP ${response.status}`);
    }

    const payload = (await response.json()) as { data?: Partial<UserProgress> };
    const merged = mergeProgress(storageService.getProgress(), normalizeProgress(payload.data ?? {}));
    storageService.replaceProgress(merged);
    state = { ...state, lastSyncedAt: new Date().toISOString() };
    setStatus('synced');
    // Cập nhật các trang đang mở; inFlight chặn vòng lặp gọi lại API.
    notifyProgressUpdated();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    setStatus('error', translateSyncError(message));
  } finally {
    inFlight = false;
    if (pendingRerun) {
      pendingRerun = false;
      void syncNow();
    }
  }
}

function schedulePush(): void {
  if (!isCloudConfigured || inFlight) return;
  if (pushTimer !== null) window.clearTimeout(pushTimer);
  pushTimer = window.setTimeout(() => {
    pushTimer = null;
    void syncNow();
  }, 900);
}

export function initCloudSync(): void {
  if (initialized) return;
  initialized = true;

  if (!isCloudConfigured) {
    setStatus('disabled');
    return;
  }

  void syncNow();
  window.addEventListener(PROGRESS_UPDATED_EVENT, schedulePush);
  window.addEventListener('online', () => void syncNow());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void syncNow();
  });
}
