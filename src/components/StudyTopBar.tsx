import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import type { ResolvedDeck } from '../types';

interface StudyTopBarProps {
  deck: ResolvedDeck;
  modeLabel: string;
  progressPct: number;
  progressLabel: string;
  actions?: ReactNode;
}

export function StudyTopBar({ deck, modeLabel, progressPct, progressLabel, actions }: StudyTopBarProps) {
  return (
    <header className="study-topbar">
      <div className="study-topbar-inner">
        <Link
          to={`/sets/${deck.id}`}
          className="btn btn-ghost btn-icon"
          aria-label="Thoát phiên học và về bộ thẻ"
          title="Thoát"
        >
          <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
        </Link>

        <div className="study-topbar-title">
          <span>{modeLabel}</span>
          <strong>{deck.title}</strong>
        </div>

        <div className="study-progress" aria-hidden="true">
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${Math.min(100, Math.max(0, progressPct))}%` }}
            />
          </div>
          <span className="study-progress-label hidden sm:inline">{progressLabel}</span>
        </div>

        {actions && <div className="flex items-center gap-1.5">{actions}</div>}
      </div>
    </header>
  );
}
