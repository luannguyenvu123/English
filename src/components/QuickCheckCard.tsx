import { useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { storageService } from '../services/storage';
import { SpeakButton } from './SpeakButton';
import type { OptionKey, Question, QuizScopeId } from '../types';

interface QuickCheckCardProps {
  question: Question;
  scopeId: QuizScopeId;
  indexLabel?: string;
}

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];

export function QuickCheckCard({ question, scopeId, indexLabel }: QuickCheckCardProps) {
  const [selected, setSelected] = useState<OptionKey | null>(null);

  const isAnswered = selected !== null;
  const isCorrect = selected === question.answer;
  const completedSentence = question.stem.replace('______', question.options[question.answer]);

  const handleSelect = (key: OptionKey) => {
    if (isAnswered) return;
    setSelected(key);
    storageService.recordQuestionResult(scopeId, question.id, key === question.answer);
    window.dispatchEvent(new Event('app-progress-updated'));
  };

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <span className="font-mono-num text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          {indexLabel ?? `Câu ${question.numberInSource}`}
        </span>
        <div className="flex items-center gap-2">
          <SpeakButton text={isAnswered ? completedSentence : question.stem} />
          {isAnswered && (
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="inline-flex min-h-[44px] sm:min-h-[32px] items-center gap-1 rounded-md px-2.5 sm:px-2 text-xs font-semibold text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
              <span>Làm lại</span>
            </button>
          )}
        </div>
      </div>

      <p className="text-base font-medium text-[var(--text-primary)] leading-relaxed mb-3">
        {question.stem}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {OPTION_KEYS.map((key) => {
          const isThisSelected = selected === key;
          const isRightOption = question.answer === key;

          let btnStyle =
            'border-[var(--border-default)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:border-[var(--border-strong)]';
          if (isAnswered) {
            if (isRightOption) {
              btnStyle =
                'border-[#059669] bg-[#ECFDF5] text-[#065F46] font-bold dark:bg-[#052E16] dark:text-[#A7F3D0] dark:border-[#10B981]';
            } else if (isThisSelected) {
              btnStyle =
                'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B] dark:bg-[#450A0A] dark:text-[#FECACA] dark:border-[#EF4444]';
            } else {
              btnStyle =
                'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-muted)] opacity-55';
            }
          }

          return (
            <button
              key={key}
              type="button"
              disabled={isAnswered}
              onClick={() => handleSelect(key)}
              className={`flex min-h-[44px] items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors cursor-pointer disabled:cursor-default ${btnStyle}`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="font-mono-num font-bold shrink-0">({key})</span>
                <span className="break-words leading-snug">{question.options[key]}</span>
              </span>
              {isAnswered && isRightOption && (
                <CheckCircle2
                  className="h-4 w-4 text-[#059669] dark:text-[#34D399] shrink-0"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              )}
              {isAnswered && isThisSelected && !isRightOption && (
                <XCircle
                  className="h-4 w-4 text-[#DC2626] dark:text-[#F87171] shrink-0"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      {isAnswered && (
        <div
          role="status"
          aria-live="polite"
          className={`mt-3 rounded-lg p-3 text-sm leading-relaxed border ${
            isCorrect
              ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0] dark:bg-[#052E16] dark:text-[#A7F3D0] dark:border-[#047857]'
              : 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA] dark:bg-[#450A0A] dark:text-[#FECACA] dark:border-[#DC2626]'
          }`}
        >
          <div className="flex items-center gap-1.5 font-bold mb-1">
            {isCorrect ? (
              <>
                <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>Chính xác — Đáp án ({question.answer})</span>
              </>
            ) : (
              <>
                <XCircle className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>
                  Chưa đúng — Đáp án đúng là ({question.answer}) {question.options[question.answer]}
                </span>
              </>
            )}
          </div>
          <p>{question.explanationVi}</p>
          {question.translationVi && (
            <p className="mt-1 text-xs opacity-90">Dịch: {question.translationVi}</p>
          )}
        </div>
      )}
    </div>
  );
}
