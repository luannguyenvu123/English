import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  CloudOff,
  Loader2,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useCloudSync } from '../hooks/useCloudSync';
import { syncNow } from '../services/cloudSync';

function formatSyncedAt(iso: string | null): string {
  if (!iso) return 'Chưa đồng bộ';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Chưa đồng bộ';
  return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}

export function SyncPage() {
  const sync = useCloudSync();
  const [busy, setBusy] = useState(false);

  const handleSyncNow = async () => {
    setBusy(true);
    await syncNow();
    setBusy(false);
  };

  return (
    <div className="fade-up">
      <div className="mb-6">
        <span className="eyebrow">Đồng bộ</span>
        <h1 className="page-title mt-1">Tiến độ trên mọi thiết bị</h1>
        <p className="page-subtitle mt-2 max-w-[62ch]">
          Tiến độ được lưu trong PostgreSQL và đồng bộ qua API giữa máy tính, bản web đã deploy và điện
          thoại. Dữ liệu vẫn được lưu ngay trên thiết bị nên bạn học được cả khi mất mạng.
        </p>
      </div>

      {!sync.configured ? (
        <section className="card card-pad max-w-[760px]">
          <div className="flex items-start gap-3">
            <span className="icon-tile accent-amber">
              <CloudOff className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="section-title text-[18px]">Chưa cấu hình đồng bộ</h2>
              <p className="mt-1 text-[14px] leading-relaxed text-[var(--text-2)]">
                App vẫn hoạt động bình thường và lưu tiến độ trên thiết bị này. Để bật đồng bộ qua API,
                làm theo các bước sau rồi tải lại trang:
              </p>
              <ol className="mt-4 space-y-3 text-[14px] leading-relaxed text-[var(--text-2)]">
                <li>
                  <strong className="text-[var(--text)]">1. Tạo file .env</strong> từ{' '}
                  <code className="kbd">.env.example</code>, điền{' '}
                  <code className="kbd">DATABASE_URL</code>, <code className="kbd">DIRECT_URL</code>,{' '}
                  <code className="kbd">API_KEY</code> và <code className="kbd">VITE_API_KEY</code>{' '}
                  (hai key phải giống nhau).
                </li>
                <li>
                  <strong className="text-[var(--text)]">2. Đồng bộ bảng</strong>: chạy{' '}
                  <code className="kbd">npm run prisma:deploy</code> hoặc{' '}
                  <code className="kbd">npm run prisma:push</code>.
                </li>
                <li>
                  <strong className="text-[var(--text)]">3. Chạy server</strong>:{' '}
                  <code className="kbd">npm run server:start</code> (API + web cùng cổng 3000), hoặc
                  chạy <code className="kbd">npm run dev</code> cùng server để Vite proxy{' '}
                  <code className="kbd">/api</code>.
                </li>
              </ol>
            </div>
          </div>
        </section>
      ) : (
        <section className="card card-pad max-w-[760px]">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="icon-tile accent-emerald">
                <Cloud className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="section-title text-[18px]">Kết nối API & PostgreSQL</h2>
                <p className="mt-1 text-[14px] text-[var(--text-2)]">
                  Đồng bộ tự động sau mỗi lượt học, qua <code className="kbd">/api/v1/progress</code>.
                </p>
              </div>
            </div>
            <span
              className={`badge ${
                sync.status === 'error'
                  ? 'badge-danger'
                  : sync.status === 'syncing' || !sync.lastSyncedAt
                    ? 'badge-warning'
                    : 'badge-success'
              }`}
            >
              {sync.status === 'error' ? (
                <AlertCircle className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
              ) : sync.status === 'syncing' || !sync.lastSyncedAt ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={2.2} aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
              )}
              {sync.status === 'error'
                ? 'Lỗi đồng bộ'
                : sync.status === 'syncing' || !sync.lastSyncedAt
                  ? 'Đang đồng bộ'
                  : 'Đã đồng bộ'}
            </span>
          </div>

          {sync.error && (
            <div className="feedback-banner is-wrong mt-4" role="alert">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              <p className="font-semibold">{sync.error}</p>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSyncNow}
              disabled={busy}
            >
              <RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} strokeWidth={2} aria-hidden="true" />
              Đồng bộ ngay
            </button>
            <span className="text-[13px] text-[var(--text-3)]">
              Cập nhật lần cuối: {formatSyncedAt(sync.lastSyncedAt)}
            </span>
          </div>

          <div className="mt-5 flex items-start gap-2 rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-[13px] leading-relaxed text-[var(--text-2)]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]" strokeWidth={2} aria-hidden="true" />
            <p>
              Mỗi thao tác học được lưu ngay trên thiết bị rồi tự đẩy lên API. Khi mở ở thiết bị hoặc
              tên miền khác, hai bản tiến độ được gộp trên server: từ đã thuộc/gắn sao được hợp nhất,
              lịch ôn giữ lần mới hơn, kỷ lục giữ thời gian tốt nhất — không làm mất dữ liệu.
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
