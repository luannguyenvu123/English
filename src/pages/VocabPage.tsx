import { Link } from 'react-router-dom';
import { ArrowLeft, Library } from 'lucide-react';
import { vocabList } from '../data';
import { Card } from '../components/ui';
import { VocabList } from '../components/VocabList';

export function VocabPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-5">
      <Card className="p-5 sm:p-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] mb-2"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
          <span>Quay về trang chủ</span>
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)] shrink-0">
              <Library className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                Kho từ vựng 4 bài học
              </h1>
              <p className="text-sm text-[var(--text-secondary)]">
                Tổng cộng <strong className="font-mono-num">{vocabList.length}</strong> mục từ vựng &amp; cụm từ chuẩn hóa từ tài liệu gốc (từ trùng giữa nhiều bài đã được gộp thẻ).
              </p>
            </div>
          </div>
        </div>
      </Card>

      <VocabList items={vocabList} />
    </main>
  );
}
