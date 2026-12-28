import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, XCircle } from 'lucide-react';
import type { VocabCard } from '../types';
import { IpaText } from './IpaText';
import { PosBadge } from './PosBadge';
import { SpeakButton } from './SpeakButton';

interface StudySummaryProps {
  modeTitle: string;
  deckId: string;
  deckTitle: string;
  correctCount: number;
  totalCount: number;
  wrongCards: VocabCard[];
  extraLabel?: string;
  extraValue?: string;
  retryWrongLabel?: string;
  onRetryAll: () => void;
  onRetryWrong?: () => void;
}

export function StudySummary({
  modeTitle,
  deckId,
  deckTitle,
  correctCount,
  totalCount,
  wrongCards,
  extraLabel,
  extraValue,
  retryWrongLabel,
  onRetryAll,
  onRetryWrong,
}: StudySummaryProps) {
  const pct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
  const ringColor =
    pct >= 80 ? 'var(--success)' : pct >= 50 ? 'var(--warning)' : 'var(--danger)';
  const hasWrong = wrongCards.length > 0 && Boolean(onRetryWrong);

  return (
    <div className="fade-up space-y-4">
      <div className="summary-card">
        <div className="summary-head">
          <div
            className="summary-ring"
            style={{ '--pct': pct, '--ring-color': ringColor } as CSSProperties}
            aria-hidden="true"
          >
            <span className="summary-ring-value tabular">{pct}%</span>
          </div>
          <div className="min-w-0">
            <span className="eyebrow">Hoàn thành phiên học</span>
            <h1 className="summary-title mt-1">{modeTitle}</h1>
            <p className="summary-sub">{deckTitle}</p>
          </div>
        </div>

        <div className="summary-metrics">
          <div className="summary-metric is-success">
            <span className="summary-metric-label">Trả lời đúng</span>
            <span className="summary-metric-value tabular">
              {correctCount}/{totalCount}
            </span>
          </div>
          <div className={`summary-metric ${wrongCards.length > 0 ? 'is-danger' : ''}`}>
            <span className="summary-metric-label">Cần ôn lại</span>
            <span className="summary-metric-value tabular">{wrongCards.length} từ</span>
          </div>
          {extraLabel && extraValue && (
            <div className="summary-metric">
              <span className="summary-metric-label">{extraLabel}</span>
              <span className="summary-metric-value">{extraValue}</span>
            </div>
          )}
        </div>

        <div className="summary-actions">
          {hasWrong && (
            <button type="button" className="btn btn-primary btn-lg" onClick={onRetryWrong}>
              <RotateCcw className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              {retryWrongLabel ?? `Ôn lại ${wrongCards.length} từ chưa nhớ`}
            </button>
          )}
          <button
            type="button"
            className={`btn btn-lg ${hasWrong ? 'btn-outline' : 'btn-primary'}`}
            onClick={onRetryAll}
          >
            <RotateCcw className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            Học lại từ đầu
          </button>
          <Link to={`/sets/${deckId}`} className="btn btn-ghost btn-lg">
            Về bộ thẻ
          </Link>
        </div>
      </div>

      {wrongCards.length > 0 && (
        <div className="summary-card">
          <div className="flex items-center gap-2">
            <XCircle className="h-5 w-5 text-[var(--danger)]" strokeWidth={2} aria-hidden="true" />
            <h2 className="section-title">Từ cần ôn lại ({wrongCards.length})</h2>
          </div>
          <div className="review-list">
            {wrongCards.map((card) => (
              <div key={card.id} className="review-item">
                <SpeakButton text={card.term} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="review-item-term">{card.term}</span>
                    <IpaText ipa={card.ipa} />
                    <PosBadge pos={card.pos} />
                  </div>
                  <div className="review-item-meaning">{card.meaning}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
