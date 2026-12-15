import { Link } from 'react-router-dom';
import { CheckCircle2, RotateCcw, Trophy, AlertTriangle } from 'lucide-react';
import { VocabPosBadge } from './PosBadge';
import { SpeakButton } from './SpeakButton';
import { Button, Card } from './ui';
import { getPronounRoleInfo } from '../utils/studyDeck';
import type { VocabItem } from '../types';

interface StudySummaryProps {
  modeTitle: string;
  deckLabel: string;
  correctCount: number;
  totalCount: number;
  wrongItems: VocabItem[];
  extraMetricLabel?: string;
  extraMetricValue?: string;
  backToStudyUrl: string;
  onRetryAll: () => void;
  onRetryWrong?: () => void;
}

export function StudySummary({
  modeTitle,
  deckLabel,
  correctCount,
  totalCount,
  wrongItems,
  extraMetricLabel,
  extraMetricValue,
  backToStudyUrl,
  onRetryAll,
  onRetryWrong,
}: StudySummaryProps) {
  const pct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 100;
  const isGreat = wrongItems.length === 0 || pct >= 80;

  return (
    <div className="space-y-6">
      <Card variant="elevated" className="p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-default)] pb-5">
          <div className="flex items-center gap-3.5">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-xl border ${
                isGreat
                  ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46] dark:border-[#047857] dark:bg-[#052E16] dark:text-[#A7F3D0]'
                  : 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E] dark:border-[#B45309] dark:bg-[#451A03] dark:text-[#FDE68A]'
              }`}
            >
              {isGreat ? (
                <Trophy className="h-6 w-6" strokeWidth={1.85} aria-hidden="true" />
              ) : (
                <AlertTriangle className="h-6 w-6" strokeWidth={1.85} aria-hidden="true" />
              )}
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Hoàn thành {modeTitle}
              </span>
              <h2 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
                {deckLabel}
              </h2>
            </div>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="font-mono-num text-4xl font-bold text-[var(--text-primary)]">
              {correctCount}/{totalCount}
            </span>
            <span className="font-mono-num text-lg font-bold text-[var(--text-muted)]">({pct}%)</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl bg-[#ECFDF5] dark:bg-[#052E16] p-3.5 border border-[#A7F3D0] dark:border-[#047857]">
            <span className="block text-xs text-[#065F46] dark:text-[#A7F3D0] font-semibold">
              Trả lời đúng
            </span>
            <span className="font-mono-num text-lg font-bold text-[#065F46] dark:text-[#ECFDF5] inline-flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              {correctCount} thẻ
            </span>
          </div>

          <div className="rounded-xl bg-[#FEF2F2] dark:bg-[#450A0A] p-3.5 border border-[#FECACA] dark:border-[#DC2626]">
            <span className="block text-xs text-[#991B1B] dark:text-[#FECACA] font-semibold">
              Từ cần ôn lại
            </span>
            <span className="font-mono-num text-lg font-bold text-[#991B1B] dark:text-[#FEF2F2]">
              {wrongItems.length} thẻ
            </span>
          </div>

          {extraMetricLabel && extraMetricValue && (
            <div className="rounded-xl bg-[var(--bg-surface-muted)] p-3.5 border border-[var(--border-default)]">
              <span className="block text-xs text-[var(--text-muted)] font-semibold">
                {extraMetricLabel}
              </span>
              <span className="text-base font-bold text-[var(--text-primary)]">{extraMetricValue}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          {wrongItems.length > 0 && onRetryWrong && (
            <Button variant="danger" size="md" onClick={onRetryWrong}>
              <RotateCcw className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
              <span>Ôn lại {wrongItems.length} từ cần ôn</span>
            </Button>
          )}
          <Button variant="outline" size="md" onClick={onRetryAll}>
            <RotateCcw className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
            <span>Học lại phiên mới</span>
          </Button>
          <Link to={backToStudyUrl}>
            <Button variant="secondary" size="md">
              Chọn bộ thẻ khác
            </Button>
          </Link>
        </div>
      </Card>

      {wrongItems.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-editorial text-xl font-bold text-[var(--text-primary)]">
            Từ cần ôn ({wrongItems.length} từ)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {wrongItems.map((item) => {
              const role = getPronounRoleInfo(item);
              return (
                <Card
                  key={item.id}
                  className="border-[#FECACA] dark:border-[#DC2626] p-4 space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span className="text-lg font-bold text-[var(--text-primary)]">
                        {item.term}
                      </span>
                      <VocabPosBadge pos={item.pos} />
                      {role.displayLabel && (
                        <span className="rounded-md bg-[#F5F3FF] dark:bg-[#2E1065] text-[#5B21B6] dark:text-[#DDD6FE] px-2 py-0.5 text-xs font-semibold">
                          {role.displayLabel}
                        </span>
                      )}
                    </div>
                    <SpeakButton text={item.term} />
                  </div>
                  <p className="text-base text-[var(--text-secondary)]">{item.meaningVi}</p>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
