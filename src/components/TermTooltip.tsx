import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { HelpCircle } from 'lucide-react';
import type { GlossaryEntry } from '../types';

interface TermTooltipProps {
  matchedText: string;
  entry: GlossaryEntry;
}

export function TermTooltip({ matchedText, entry }: TermTooltipProps) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; placeBelow: boolean }>({
    top: 0,
    left: 16,
    placeBelow: false,
  });
  const buttonRef = useRef<HTMLButtonElement>(null);

  const updatePosition = () => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const tooltipWidth = Math.min(288, window.innerWidth - 32);
    const centerLeft = rect.left + rect.width / 2 - tooltipWidth / 2;
    const clampedLeft = Math.max(16, Math.min(centerLeft, window.innerWidth - tooltipWidth - 16));
    const placeBelow = rect.top < 140;
    const top = placeBelow ? rect.bottom + 8 : rect.top - 8;
    setCoords({ top, left: clampedLeft, placeBelow });
  };

  useEffect(() => {
    if (!open) return;
    updatePosition();

    const handleOutside = (e: Event) => {
      if (buttonRef.current && !buttonRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const handleScrollOrResize = () => updatePosition();

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside, { passive: true });
    document.addEventListener('keydown', handleKey);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKey);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [open]);

  return (
    <span className="relative inline-block">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        className="inline-flex items-center gap-0.5 rounded border-b border-dashed border-[var(--border-strong)] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] px-0.5 cursor-help"
        aria-label={`Giải thích thuật ngữ ${matchedText}`}
        aria-expanded={open}
      >
        <span>{matchedText}</span>
        <HelpCircle
          className="inline h-3.5 w-3.5 text-[var(--text-muted)] shrink-0"
          strokeWidth={1.85}
          aria-hidden="true"
        />
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <span
            role="tooltip"
            style={{
              position: 'fixed',
              top: coords.top,
              left: coords.left,
              width: 'min(288px, calc(100vw - 32px))',
              transform: coords.placeBelow ? 'none' : 'translateY(-100%)',
            }}
            className="z-50 pointer-events-none rounded-xl border border-[#44403C] bg-[#1C1917] dark:bg-[#28241F] dark:border-[#57534E] p-3.5 text-left text-xs sm:text-[13px] leading-relaxed text-[#FAF7F2] shadow-[var(--shadow-popover)]"
          >
            <span className="block font-bold text-[#FDE68A] mb-1">{entry.label}</span>
            <span className="block text-[#F5F2EB]">{entry.shortVi}</span>
          </span>,
          document.body
        )}
    </span>
  );
}
