import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowLeftRight, ArrowRight, CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import { vocabList } from '../data';
import { storageService } from '../services/storage';
import { advanceLeitner, isKnownBySrsBox } from '../utils/leitner';
import {
  buildStudySearchString,
  DECK_LABELS,
  filterVocabDeck,
  getCleanVocabNote,
  getPronounRoleInfo,
  parseDeckFiltersFromSearch,
} from '../utils/studyDeck';
import { generateVocabQuiz, type VocabQuizDirection } from '../utils/vocabQuizGenerator';
import { Button, Card, EmptyState } from '../components/ui';
import { VocabPosBadge } from '../components/PosBadge';
import { SpeakButton } from '../components/SpeakButton';
import { StudySummary } from '../components/StudySummary';
import type { VocabItem } from '../types';

const QUIZ_LIMIT = 15;

export function StudyQuizPage() {
  const [searchParams] = useSearchParams();
  const filters = useMemo(() => parseDeckFiltersFromSearch(searchParams), [searchParams]);
  const backToStudyUrl = `/study?${buildStudySearchString(filters)}`;

  const [direction, setDirection] = useState<VocabQuizDirection>('en-vi');
  const [sessionSeed, setSessionSeed] = useState(0);
  const [overridePool, setOverridePool] = useState<VocabItem[] | null>(null);

  const deckPool = useMemo(() => {
    const prog = storageService.getProgress();
    return filterVocabDeck(vocabList, prog, filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.deck, filters.pos, filters.group, filters.type]);

  const quizQuestions = useMemo(() => {
    const pool = overridePool ?? deckPool;
    return generateVocabQuiz(pool, vocabList, direction, QUIZ_LIMIT);
  }, [overridePool, deckPool, direction, sessionSeed]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongItems, setWrongItems] = useState<VocabItem[]>([]);
  const [finished, setFinished] = useState(false);

  const currentQ = quizQuestions[currentIndex];

  const handleSelectOption = (optIdx: number) => {
    if (!currentQ || selectedIdx !== null) return;
    setSelectedIdx(optIdx);

    const isCorrect = optIdx === currentQ.correctIndex;
    const prog = storageService.getProgress();
    const nextSrs = advanceLeitner(prog.vocabSrs[currentQ.target.id], isCorrect);
    storageService.saveVocabSrsResult(currentQ.target.id, nextSrs, isKnownBySrsBox(nextSrs));
    window.dispatchEvent(new Event('app-progress-updated'));

    if (isCorrect) {
      setCorrectCount((c) => c + 1);
    } else {
      setWrongItems((prev) =>
        prev.some((w) => w.id === currentQ.target.id) ? prev : [...prev, currentQ.target]
      );
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 >= quizQuestions.length) {
      setFinished(true);
    } else {
      setCurrentIndex((i) => i + 1);
      setSelectedIdx(null);
    }
  };

  const restartSession = (retryWrong: boolean, nextDir?: VocabQuizDirection) => {
    if (nextDir) setDirection(nextDir);
    if (retryWrong && wrongItems.length > 0) {
      setOverridePool([...wrongItems]);
    } else {
      setOverridePool(null);
      setSessionSeed((s) => s + 1);
    }
    setCurrentIndex(0);
    setSelectedIdx(null);
    setCorrectCount(0);
    setWrongItems([]);
    setFinished(false);
  };

  if (quizQuestions.length === 0 || !currentQ) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10">
        <EmptyState
          icon={<HelpCircle className="h-6 w-6" strokeWidth={1.85} aria-hidden="true" />}
          title="Không có thẻ nào để tạo trắc nghiệm"
          description="Bộ thẻ đang chọn chưa có từ nào. Hãy quay lại chọn bộ thẻ khác."
          action={
            <Link
              to={backToStudyUrl}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#6D28D9] px-5 py-2.5 text-sm font-bold text-white"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
              <span>Quay lại chọn bộ thẻ</span>
            </Link>
          }
        />
      </main>
    );
  }

  if (finished) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        <StudySummary
          modeTitle="Trắc nghiệm từ vựng"
          deckLabel={DECK_LABELS[filters.deck]}
          correctCount={correctCount}
          totalCount={quizQuestions.length}
          wrongItems={wrongItems}
          extraMetricLabel="Chiều kiểm tra"
          extraMetricValue={direction === 'en-vi' ? 'Anh → Việt' : 'Việt → Anh'}
          backToStudyUrl={backToStudyUrl}
          onRetryAll={() => restartSession(false)}
          onRetryWrong={wrongItems.length > 0 ? () => restartSession(true) : undefined}
        />
      </main>
    );
  }

  const isAnswered = selectedIdx !== null;
  const isCorrect = selectedIdx === currentQ.correctIndex;
  const role = getPronounRoleInfo(currentQ.target);
  const cleanNote = getCleanVocabNote(currentQ.target);
  const pct = Math.round(((currentIndex + 1) / quizQuestions.length) * 100);

  return (
    <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6 space-y-5">
      <Card className="p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Link
              to={backToStudyUrl}
              className="inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 sm:px-2.5 py-1 text-xs font-bold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
              <span>Bộ thẻ</span>
            </Link>
            <h1 className="font-editorial text-lg sm:text-xl font-bold text-[var(--text-primary)]">
              Trắc nghiệm: {DECK_LABELS[filters.deck]}
            </h1>
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={() => restartSession(false, direction === 'en-vi' ? 'vi-en' : 'en-vi')}
          >
            <ArrowLeftRight className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
            <span>{direction === 'en-vi' ? 'Anh → Việt' : 'Việt → Anh'}</span>
          </Button>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs font-semibold text-[var(--text-muted)]">
            <span className="font-mono-num">
              Câu {currentIndex + 1} / {quizQuestions.length}
            </span>
            <span className="font-mono-num">Đúng: {correctCount}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
            <div
              className="h-full rounded-full bg-[#6D28D9] dark:bg-[#8B5CF6] transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </Card>

      <Card variant="elevated" className="p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-default)]">
          <div className="flex flex-wrap items-center gap-2">
            <VocabPosBadge pos={currentQ.target.pos} />
            {role.displayLabel && (
              <span className="rounded-md border border-[#DDD6FE] bg-[#F5F3FF] text-[#5B21B6] dark:border-[#6D28D9] dark:bg-[#2E1065] dark:text-[#DDD6FE] px-2.5 py-0.5 text-xs font-bold">
                {role.displayLabel}
              </span>
            )}
          </div>
          {(direction === 'en-vi' || isAnswered) && <SpeakButton text={currentQ.target.term} />}
        </div>

        <div className="py-2 space-y-1">
          <span className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            {direction === 'en-vi' ? 'Chọn nghĩa tiếng Việt đúng:' : 'Chọn từ tiếng Anh đúng:'}
          </span>
          <p className="font-editorial text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
            {currentQ.prompt}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {currentQ.options.map((opt, idx) => {
            const isSelected = selectedIdx === idx;
            let btnClass =
              'border-[var(--border-default)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:border-[var(--border-strong)]';

            if (isAnswered) {
              if (opt.isCorrect) {
                btnClass =
                  'border-[#059669] bg-[#ECFDF5] text-[#065F46] font-bold dark:bg-[#052E16] dark:text-[#A7F3D0] dark:border-[#10B981]';
              } else if (isSelected) {
                btnClass =
                  'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B] dark:bg-[#450A0A] dark:text-[#FECACA] dark:border-[#EF4444]';
              } else {
                btnClass =
                  'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-muted)] opacity-55';
              }
            }

            return (
              <button
                key={`${opt.id}-${idx}`}
                type="button"
                disabled={isAnswered}
                onClick={() => handleSelectOption(idx)}
                className={`flex min-h-[50px] items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-base transition-colors cursor-pointer disabled:cursor-default ${btnClass}`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span className="font-mono-num flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-current/25 bg-[var(--bg-surface)]/80 text-sm font-bold">
                    {['A', 'B', 'C', 'D'][idx]}
                  </span>
                  <span>{opt.text}</span>
                </span>
                {isAnswered && opt.isCorrect && (
                  <CheckCircle2 className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
                )}
                {isAnswered && isSelected && !opt.isCorrect && (
                  <XCircle className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div className="space-y-4">
            <div
              role="status"
              aria-live="polite"
              className={`rounded-xl border p-4 space-y-1 ${
                isCorrect
                  ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46] dark:border-[#047857] dark:bg-[#052E16] dark:text-[#A7F3D0]'
                  : 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] dark:border-[#DC2626] dark:bg-[#450A0A] dark:text-[#FECACA]'
              }`}
            >
              <p className="font-bold flex items-center gap-1.5">
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
                    <span>Chính xác!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
                    <span>
                      Chưa đúng — Đáp án đúng: {currentQ.options[currentQ.correctIndex]?.text}
                    </span>
                  </>
                )}
              </p>
              {cleanNote && <p className="text-sm opacity-90">Ghi chú: {cleanNote}</p>}
            </div>

            <Button variant="secondary" size="lg" className="w-full" onClick={handleNext}>
              <span>
                {currentIndex + 1 >= quizQuestions.length ? 'Xem tổng kết' : 'Câu tiếp theo'}
              </span>
              <ArrowRight className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
            </Button>
          </div>
        )}
      </Card>
    </main>
  );
}
