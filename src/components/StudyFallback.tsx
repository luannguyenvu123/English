import { Link } from 'react-router-dom';
import { Layers } from 'lucide-react';
import { EmptyState } from './EmptyState';

interface StudyFallbackProps {
  deckId?: string;
  title: string;
  description: string;
  primaryLabel?: string;
  primaryTo?: string;
  secondaryLabel?: string;
  secondaryTo?: string;
}

export function StudyFallback({
  deckId,
  title,
  description,
  primaryLabel = 'Về bộ thẻ',
  primaryTo,
  secondaryLabel,
  secondaryTo,
}: StudyFallbackProps) {
  return (
    <div className="study-shell">
      <main className="study-main flex items-center justify-center">
        <div className="w-full max-w-[560px]">
          <EmptyState
            icon={<Layers className="h-6 w-6" strokeWidth={2} aria-hidden="true" />}
            title={title}
            description={description}
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Link to={primaryTo ?? (deckId ? `/sets/${deckId}` : '/library')} className="btn btn-primary">
                  {primaryLabel}
                </Link>
                {secondaryLabel && secondaryTo && (
                  <Link to={secondaryTo} className="btn btn-outline">
                    {secondaryLabel}
                  </Link>
                )}
              </div>
            }
          />
        </div>
      </main>
    </div>
  );
}
