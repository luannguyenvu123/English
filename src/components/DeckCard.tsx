import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { ResolvedDeck, UserProgress } from '../types';
import { getDeckProgress } from '../utils/progress';
import { DeckIcon } from './DeckIcon';

interface DeckCardProps {
  deck: ResolvedDeck;
  progress: UserProgress;
}

export function DeckCard({ deck, progress }: DeckCardProps) {
  const stats = getDeckProgress(deck, progress);
  const isDueDeck = deck.id === 'due';
  const isEmpty = stats.total === 0;
  const isMastered = stats.total > 0 && stats.mastered === stats.total;

  return (
    <Link to={`/sets/${deck.id}`} className="deck-card">
      <div className="deck-card-top">
        <DeckIcon icon={deck.icon} accent={deck.accent} />
        {isDueDeck && stats.total > 0 ? (
          <span className="badge badge-warning">Cần ôn</span>
        ) : isMastered ? (
          <span className="badge badge-success">Đã thuộc</span>
        ) : stats.startedPct > 0 ? (
          <span className="badge badge-brand">{stats.masteredPct}%</span>
        ) : null}
      </div>

      <div>
        <h3 className="deck-card-title">{deck.title}</h3>
        <p className="deck-card-desc">{deck.description}</p>
      </div>

      <div className="deck-card-foot">
        <div className="deck-card-meta">
          <span className="tabular">{stats.total} thuật ngữ</span>
          {!isEmpty && !isDueDeck && (
            <span className="tabular">
              Đã thuộc {stats.mastered}/{stats.total}
            </span>
          )}
          {isDueDeck && !isEmpty && <span className="tabular">Đến hạn hôm nay</span>}
          {isEmpty && <span>Chưa có từ</span>}
        </div>
        <div className="flex items-center gap-3">
          <div className="progress-track flex-1">
            <div
              className={`progress-fill ${isMastered ? 'is-success' : ''}`}
              style={{ width: `${stats.masteredPct}%` }}
            />
          </div>
          <span className="deck-card-arrow" aria-hidden="true">
            <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
          </span>
        </div>
      </div>
    </Link>
  );
}
