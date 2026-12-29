import type { ThemePreference, UserProgress, VocabSrsState } from '../types';
import { toDateKey } from '../utils/date';
import { calculateDueAt } from '../utils/leitner';

export const PROGRESS_STORAGE_KEY = 'voca_progress_v1';
const LEGACY_STORAGE_KEY = 'toeic_part5_beginner_progress_v1';
export const PROGRESS_UPDATED_EVENT = 'voca-progress-updated';

function createDefaultProgress(): UserProgress {
  return {
    knownVocabIds: [],
    starredVocabIds: [],
    vocabSrs: {},
    themePreference: 'system',
    lastDeckId: null,
    activityByDay: {},
    matchBestTimesMs: {},
    sessionsCompleted: 0,
  };
}

function normalizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return Array.from(new Set(value.filter((item): item is string => typeof item === 'string')));
}

function normalizeSrsMap(value: unknown): Record<string, VocabSrsState> {
  if (!value || typeof value !== 'object') return {};
  return value as Record<string, VocabSrsState>;
}

function normalizeNumberMap(value: unknown): Record<string, number> {
  if (!value || typeof value !== 'object') return {};
  const result: Record<string, number> = {};
  for (const [key, count] of Object.entries(value as Record<string, unknown>)) {
    if (typeof count === 'number' && Number.isFinite(count) && count > 0) {
      result[key] = count;
    }
  }
  return result;
}

function normalizeTheme(value: unknown): ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system' ? value : 'system';
}

export function normalizeProgress(raw: Partial<UserProgress>): UserProgress {
  return {
    knownVocabIds: normalizeStringArray(raw.knownVocabIds),
    starredVocabIds: normalizeStringArray(raw.starredVocabIds),
    vocabSrs: normalizeSrsMap(raw.vocabSrs),
    themePreference: normalizeTheme(raw.themePreference),
    lastDeckId: typeof raw.lastDeckId === 'string' ? raw.lastDeckId : null,
    activityByDay: normalizeNumberMap(raw.activityByDay),
    matchBestTimesMs: normalizeNumberMap(raw.matchBestTimesMs),
    sessionsCompleted:
      typeof raw.sessionsCompleted === 'number' && raw.sessionsCompleted >= 0
        ? Math.floor(raw.sessionsCompleted)
        : 0,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : undefined,
  };
}

function readStorage(key: string): Partial<UserProgress> | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function safeRead(): UserProgress {
  if (typeof window === 'undefined') return createDefaultProgress();

  const current = readStorage(PROGRESS_STORAGE_KEY);
  if (current) return normalizeProgress(current);

  // Di trú tiến độ từ phiên bản web cũ (nếu có) để người học không mất dữ liệu.
  const legacy = readStorage(LEGACY_STORAGE_KEY);
  if (legacy) {
    return normalizeProgress({
      knownVocabIds: legacy.knownVocabIds,
      starredVocabIds: legacy.starredVocabIds,
      vocabSrs: legacy.vocabSrs,
      themePreference: legacy.themePreference,
      matchBestTimesMs: legacy.matchBestTimesMs,
    });
  }

  return createDefaultProgress();
}

function safeWrite(progress: UserProgress): UserProgress {
  const stamped: UserProgress = { ...progress, updatedAt: new Date().toISOString() };
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(stamped));
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage hoặc bộ nhớ đã đầy.
  }
  return stamped;
}

function bumpActivity(progress: UserProgress, amount = 1): void {
  const key = toDateKey(new Date());
  progress.activityByDay[key] = (progress.activityByDay[key] ?? 0) + amount;
}

export const storageService = {
  getProgress(): UserProgress {
    return safeRead();
  },

  /** Ghi đè tiến độ sau khi gộp với dữ liệu đám mây (không xóa lịch sử thiết bị). */
  replaceProgress(progress: UserProgress): UserProgress {
    return safeWrite(normalizeProgress(progress));
  },

  setKnownVocab(vocabId: string, known: boolean): UserProgress {
    const current = safeRead();
    const exists = current.knownVocabIds.includes(vocabId);
    const now = new Date();

    if (known) {
      if (!exists) current.knownVocabIds = [...current.knownVocabIds, vocabId];
      const prev = current.vocabSrs[vocabId];
      if (!prev || prev.box < 4) {
        current.vocabSrs[vocabId] = {
          box: 4,
          dueAt: calculateDueAt(4, now),
          correctCount: (prev?.correctCount ?? 0) + 1,
          wrongCount: prev?.wrongCount ?? 0,
          lastReviewedAt: now.toISOString(),
        };
      }
    } else {
      if (exists) current.knownVocabIds = current.knownVocabIds.filter((id) => id !== vocabId);
      const prev = current.vocabSrs[vocabId];
      current.vocabSrs[vocabId] = {
        box: 1,
        dueAt: now.toISOString(),
        correctCount: prev?.correctCount ?? 0,
        wrongCount: prev?.wrongCount ?? 0,
        // Đánh dấu thời điểm bỏ "đã thuộc" để bản reset hộp 1 thắng bản hộp 4 cũ khi đồng bộ.
        lastReviewedAt: now.toISOString(),
      };
    }

    return safeWrite(current);
  },

  toggleKnownVocab(vocabId: string): UserProgress {
    const current = safeRead();
    const nextKnown = !current.knownVocabIds.includes(vocabId);
    return storageService.setKnownVocab(vocabId, nextKnown);
  },

  toggleStarredVocab(vocabId: string): UserProgress {
    const current = safeRead();
    if (current.starredVocabIds.includes(vocabId)) {
      current.starredVocabIds = current.starredVocabIds.filter((id) => id !== vocabId);
    } else {
      current.starredVocabIds = [...current.starredVocabIds, vocabId];
    }
    return safeWrite(current);
  },

  getThemePreference(): ThemePreference {
    return safeRead().themePreference;
  },

  setThemePreference(theme: ThemePreference): UserProgress {
    const current = safeRead();
    current.themePreference = theme;
    return safeWrite(current);
  },

  setLastDeck(deckId: string): UserProgress {
    const current = safeRead();
    current.lastDeckId = deckId;
    return safeWrite(current);
  },

  saveVocabSrsResult(
    vocabId: string,
    nextSrs: VocabSrsState,
    isKnownBySrs: boolean,
    options: { recordActivity?: boolean } = {}
  ): UserProgress {
    const current = safeRead();
    current.vocabSrs[vocabId] = nextSrs;

    if (isKnownBySrs) {
      if (!current.knownVocabIds.includes(vocabId)) {
        current.knownVocabIds = [...current.knownVocabIds, vocabId];
      }
    } else {
      current.knownVocabIds = current.knownVocabIds.filter((id) => id !== vocabId);
    }

    if (options.recordActivity !== false) {
      bumpActivity(current);
    }

    return safeWrite(current);
  },

  recordMatchBestTime(deckKey: string, durationMs: number): { progress: UserProgress; isNewRecord: boolean } {
    const current = safeRead();
    const prevBest = current.matchBestTimesMs[deckKey];
    const isNewRecord = prevBest === undefined || durationMs < prevBest;
    if (isNewRecord) {
      current.matchBestTimesMs[deckKey] = durationMs;
      safeWrite(current);
    }
    return { progress: current, isNewRecord };
  },

  recordSessionCompleted(): UserProgress {
    const current = safeRead();
    current.sessionsCompleted += 1;
    return safeWrite(current);
  },

  resetAll(): void {
    try {
      window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // Bỏ qua lỗi truy cập localStorage.
    }
  },
};

export function notifyProgressUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(PROGRESS_UPDATED_EVENT));
  }
}
