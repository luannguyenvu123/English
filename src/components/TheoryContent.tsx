import { useState } from 'react';
import { ChevronRight, Eye, EyeOff, Lightbulb, Sparkles } from 'lucide-react';
import { LESSON_THEMES } from '../constants/partOfSpeech';
import { getQuestionById } from '../data';
import { DataTable } from './ui';
import { ExampleBlock, looksLikeEnglishExample } from './ExampleBlock';
import { QuickCheckCard } from './QuickCheckCard';
import { RichText } from './RichText';
import { SpeakButton } from './SpeakButton';
import type { BulletItem, Lesson, LessonId, LessonSection, TableBlock, TheoryBlock } from '../types';

function TableCellRenderer({
  cell,
  isExampleCol,
  markClassName,
}: {
  cell: string;
  isExampleCol: boolean;
  markClassName: string;
}) {
  const [showTrans, setShowTrans] = useState(true);
  const lines = cell.split('\n').filter(Boolean);

  const transLines = lines.filter((l) => l.trim().startsWith('→'));
  const mainLines = lines.filter((l) => !l.trim().startsWith('→'));
  const mainText = mainLines.join(' ');
  const hasEnglish = isExampleCol && /[A-Za-z]{2,}/.test(mainText);

  return (
    <div className="space-y-1">
      {mainLines.map((line, idx) => (
        <div key={idx} className="flex flex-wrap items-center gap-1.5">
          <span className="leading-relaxed">
            <RichText
              text={line}
              highlightBold={isExampleCol || line.includes('**')}
              enableTooltips={!isExampleCol}
              markClassName={markClassName}
            />
          </span>
          {hasEnglish && idx === 0 && mainText.split(' ').length >= 2 && (
            <SpeakButton text={mainText} size="sm" />
          )}
        </div>
      ))}

      {transLines.length > 0 && (
        <div>
          <button
            type="button"
            onClick={() => setShowTrans((p) => !p)}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {showTrans ? (
              <EyeOff className="h-3 w-3" strokeWidth={1.85} aria-hidden="true" />
            ) : (
              <Eye className="h-3 w-3" strokeWidth={1.85} aria-hidden="true" />
            )}
            <span>{showTrans ? 'Ẩn dịch' : 'Hiện dịch'}</span>
          </button>
          {showTrans && (
            <div className="mt-0.5 text-sm text-[var(--text-muted)]">
              {transLines.map((t, i) => (
                <div key={i}>{t}</div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function TheoryTable({ block, markClassName }: { block: TableBlock; markClassName: string }) {
  return (
    <DataTable headers={block.headers}>
      {block.rows.map((row, rIdx) => (
        <tr key={rIdx} className="hover:bg-[var(--bg-surface-muted)]/50 align-top">
          {row.map((cell, cIdx) => {
            const headerName = (block.headers[cIdx] ?? '').toLowerCase();
            const isExampleCol =
              headerName.includes('ví dụ') ||
              headerName.includes('công thức') ||
              headerName.includes('cụm') ||
              cell.includes('→') ||
              cell.includes('**');
            return (
              <td key={cIdx} className="px-3.5 py-2.5 text-[var(--text-primary)]">
                <TableCellRenderer
                  cell={cell}
                  isExampleCol={isExampleCol}
                  markClassName={markClassName}
                />
              </td>
            );
          })}
        </tr>
      ))}
    </DataTable>
  );
}

function BulletItemView({
  item,
  markClassName,
}: {
  item: BulletItem;
  markClassName: string;
}) {
  let resolvedText = item.text;
  let resolvedTranslation = item.translationVi;

  if (!resolvedTranslation && resolvedText.includes(' -- ')) {
    const idx = resolvedText.indexOf(' -- ');
    const left = resolvedText.slice(0, idx).trim();
    const right = resolvedText.slice(idx + 4).trim();
    if (looksLikeEnglishExample(left) && right) {
      resolvedText = left;
      resolvedTranslation = right;
    }
  }

  if (resolvedTranslation || looksLikeEnglishExample(resolvedText)) {
    return (
      <div className="space-y-2">
        <ExampleBlock
          englishText={resolvedText}
          translationVi={resolvedTranslation}
          markClassName={markClassName}
        />
        {item.children && item.children.length > 0 && (
          <ul className="ml-4 space-y-2 border-l-2 border-[var(--border-default)] pl-3">
            {item.children.map((ch, idx) => (
              <li key={idx}>
                <BulletItemView item={ch} markClassName={markClassName} />
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="reading-measure text-[var(--text-secondary)]">
        <RichText text={resolvedText} highlightBold={false} markClassName={markClassName} />
      </div>
      {item.children && item.children.length > 0 && (
        <ul className="ml-4 space-y-1.5 border-l-2 border-[var(--border-default)] pl-3">
          {item.children.map((ch, idx) => (
            <li key={idx}>
              <BulletItemView item={ch} markClassName={markClassName} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function TheoryBlockList({
  blocks,
  markClassName,
}: {
  blocks: TheoryBlock[];
  markClassName: string;
}) {
  return (
    <div className="space-y-4">
      {blocks.map((block, idx) => {
        if (block.type === 'paragraph') {
          return (
            <p key={idx} className="reading-measure text-[var(--text-secondary)]">
              <RichText text={block.text} highlightBold={false} markClassName={markClassName} />
            </p>
          );
        }

        if (block.type === 'table') {
          return <TheoryTable key={idx} block={block} markClassName={markClassName} />;
        }

        if (block.type === 'callout') {
          return (
            <div
              key={idx}
              className="rounded-r-lg border border-[#FDE68A] border-l-4 border-l-[#B45309] bg-[#FFFBEB] p-4 text-[#78350F] dark:border-[#92400E] dark:border-l-[#FBBF24] dark:bg-[#451A03]/45 dark:text-[#FEF3C7]"
            >
              <div className="mb-1 flex items-center gap-1.5 font-bold text-[#92400E] dark:text-[#FDE68A]">
                <Lightbulb className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>{block.label}</span>
              </div>
              <p className="reading-measure text-[15px] sm:text-base">
                <RichText text={block.text} highlightBold={false} markClassName={markClassName} />
              </p>
            </div>
          );
        }

        if (block.type === 'list') {
          const ListTag = block.ordered ? 'ol' : 'ul';
          return (
            <ListTag
              key={idx}
              className={`space-y-2.5 ${
                block.ordered
                  ? 'list-decimal pl-5 reading-measure text-[var(--text-secondary)]'
                  : 'list-none space-y-2.5'
              }`}
            >
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className={block.ordered ? 'pl-1' : 'flex items-start gap-2.5'}>
                  {!block.ordered && (
                    <ChevronRight
                      className="mt-1.5 h-4 w-4 shrink-0 text-[var(--text-muted)]"
                      strokeWidth={1.85}
                      aria-hidden="true"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <BulletItemView item={item} markClassName={markClassName} />
                  </div>
                </li>
              ))}
            </ListTag>
          );
        }

        return null;
      })}
    </div>
  );
}

interface SectionBlockProps {
  section: LessonSection;
  lessonId: LessonId;
  isActive: boolean;
  onFocusSection: (sectionId: string) => void;
}

export function LessonSectionView({
  section,
  lessonId,
  isActive,
  onFocusSection,
}: SectionBlockProps) {
  const theme = LESSON_THEMES[lessonId];
  const quickQuestions = section.quickCheckQuestionIds
    .map((qId) => getQuestionById(qId))
    .filter((q): q is NonNullable<typeof q> => Boolean(q));

  const getScopeForQ = (part?: 'A' | 'B') => (part === 'B' ? 'mixed' : lessonId);

  return (
    <section
      id={section.id}
      onMouseEnter={() => onFocusSection(section.id)}
      onFocus={() => onFocusSection(section.id)}
      className={`scroll-mt-28 rounded-xl border bg-[var(--bg-surface)] p-5 sm:p-6 transition-colors ${
        isActive
          ? `${theme.border} ${theme.accentLeft}`
          : 'border-[var(--border-default)]'
      }`}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-default)] pb-3">
        <h2 className={`font-editorial text-xl sm:text-2xl font-bold ${theme.text}`}>
          {section.title}
        </h2>
        <button
          type="button"
          onClick={() => onFocusSection(section.id)}
          className="hidden lg:inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface-muted)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
          <span>Hiện câu thử ngay</span>
        </button>
      </div>

      <TheoryBlockList blocks={section.blocks} markClassName={theme.markBg} />

      {section.subsections.length > 0 && (
        <div className="mt-6 space-y-6">
          {section.subsections.map((sub) => (
            <div key={sub.id} id={sub.id} className="space-y-3 border-t border-[var(--border-default)] pt-5">
              <h3 className="font-editorial text-lg sm:text-xl font-bold text-[var(--text-primary)]">
                {sub.title}
              </h3>
              <TheoryBlockList blocks={sub.blocks} markClassName={theme.markBg} />
            </div>
          ))}
        </div>
      )}

      {quickQuestions.length > 0 && (
        <div className={`mt-6 rounded-xl border ${theme.border} ${theme.bgSoft} p-4 sm:p-5`}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className={`text-base sm:text-lg font-bold ${theme.text}`}>
              Kiểm tra nhanh ({quickQuestions.length} câu)
            </h3>
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Áp dụng ngay kiến thức mục này
            </span>
          </div>
          <div className="space-y-3">
            {quickQuestions.map((q, idx) => (
              <QuickCheckCard
                key={q.id}
                question={q}
                scopeId={getScopeForQ(q.part)}
                indexLabel={`Thử nhanh ${idx + 1}/${quickQuestions.length}`}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export function ExtraReferenceTablesView({ lesson }: { lesson: Lesson }) {
  if (!lesson.extraReferenceTables || lesson.extraReferenceTables.length === 0) return null;
  const theme = LESSON_THEMES[lesson.id];

  return (
    <div className="space-y-5">
      {lesson.extraReferenceTables.map((tbl, idx) => (
        <div
          key={idx}
          className={`rounded-xl border ${theme.border} bg-[var(--bg-surface)] p-5 sm:p-6`}
        >
          <h2 className={`font-editorial text-lg sm:text-xl font-bold mb-1 ${theme.text}`}>
            {tbl.title}
          </h2>
          {tbl.description && (
            <p className="text-sm text-[var(--text-muted)] mb-4">{tbl.description}</p>
          )}
          <TheoryTable
            block={{ type: 'table', headers: tbl.headers, rows: tbl.rows }}
            markClassName={theme.markBg}
          />
        </div>
      ))}
    </div>
  );
}
