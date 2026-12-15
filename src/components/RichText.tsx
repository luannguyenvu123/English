import React from 'react';
import { glossaryList } from '../data';
import { TermTooltip } from './TermTooltip';
import type { GlossaryEntry } from '../types';

const TERM_MATCHERS: { term: string; entry: GlossaryEntry }[] = glossaryList
  .flatMap((entry) => entry.terms.map((term) => ({ term, entry })))
  .sort((a, b) => b.term.length - a.term.length);

const TERM_REGEX = new RegExp(
  `(${TERM_MATCHERS.map((m) => m.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`,
  'gi'
);

function renderWithTooltips(text: string, enableTooltips: boolean, keyPrefix: string): React.ReactNode[] {
  if (!enableTooltips || !text) {
    return [text];
  }

  const parts = text.split(TERM_REGEX);
  const shownInSegment = new Set<string>();

  return parts.map((part, idx) => {
    if (!part) return null;
    const found = TERM_MATCHERS.find((m) => m.term.toLowerCase() === part.toLowerCase());
    if (found && !shownInSegment.has(found.entry.key)) {
      shownInSegment.add(found.entry.key);
      return <TermTooltip key={`${keyPrefix}-tt-${idx}`} matchedText={part} entry={found.entry} />;
    }
    return <React.Fragment key={`${keyPrefix}-txt-${idx}`}>{part}</React.Fragment>;
  });
}

interface RichTextProps {
  text: string;
  highlightBold?: boolean;
  enableTooltips?: boolean;
  markClassName?: string;
}

/**
 * Render chuỗi markdown nhẹ (**in đậm** -> <mark>, *in nghiêng* -> <em>) và gắn tooltip thuật ngữ.
 */
export function RichText({
  text,
  highlightBold = true,
  enableTooltips = true,
  markClassName = 'grammar-highlight',
}: RichTextProps) {
  const segments = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);

  return (
    <>
      {segments.map((seg, idx) => {
        if (!seg) return null;

        if (seg.startsWith('**') && seg.endsWith('**')) {
          const inner = seg.slice(2, -2);
          if (highlightBold) {
            return (
              <mark key={idx} className={`rounded px-1 py-0.5 font-bold ${markClassName}`}>
                {inner}
              </mark>
            );
          }
          return (
            <strong key={idx} className="font-bold text-[var(--text-primary)]">
              {inner}
            </strong>
          );
        }

        if (seg.startsWith('*') && seg.endsWith('*')) {
          const inner = seg.slice(1, -1);
          return (
            <em key={idx} className="italic text-[var(--text-secondary)]">
              {inner}
            </em>
          );
        }

        return (
          <React.Fragment key={idx}>
            {renderWithTooltips(seg, enableTooltips, `seg-${idx}`)}
          </React.Fragment>
        );
      })}
    </>
  );
}
