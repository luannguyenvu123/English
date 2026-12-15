import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Brain, Check, Eye, X } from 'lucide-react';
import { vocabList } from '../data';
import { storageService } from '../services/storage';
import {
  advanceLeitner,
  buildLearnQueue,
  isCardDue,
  isKnownBySrsBox,
  LEITNER_INTERVAL_DAYS,
} from '../utils/leitner';
import {
  buildStudySearchString,
  DECK_LABELS,
  filterVocabDeck,
  getCleanVocabNote,
  getPronounRoleInfo,
  parseDeckFiltersFromSearch,
} from '../utils/studyDeck';
import { Badge, Button, Card, EmptyState } from '../components/ui';
import { LessonBadge, VocabPosBadge } from '../components/PosBadge';
import { SpeakButton } from '../components/SpeakButton';
import { StudySummary } from '../components/StudySummary';
import type { VocabItem, VocabSrsState } from '../types';

const SESSION_LIMIT = 20;

export function StudyLearnPage() {
  const [searchParams] = useSearchParams();
  const filters = useMemo(() => parseDeckFiltersFromSearch(searchParams), [searchParams]);
  const backToStudyUrl = `/study?${buildStudySearchString(filters)}`;

  const [sessionSeed, setSessionSeed] = useState(0);
  const [overridePool, setOverridePool] = useState<VocabItem[] | null>(null);
  const [progressSnapshot, setProgressSnapshot] = useState(() => storageService.getProgress());

  const sessionCards = useMemo(() => {
    if (overridePool) return overridePool;
    const prog = storageService.getProgress();
    const filtered = filterVocabDeck(vocabList, prog, filters);
    return buildLearnQueue(filtered, prog.vocabSrs, new Date(), SESSION_LIMIT);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.deck, filters.pos, filters.group, filters.type, sessionSeed, overridePool]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongItems, setWrongItems] = useState<VocabItem[]>([]);
  const [finished, setFinished] = useState(false);

  const currentCard = sessionCards[currentIndex];

  const handleGrade = useCallback(
    (isCorrect: boolean) => {
      if (!currentCard || finished) return;
      const latestProgress = storageService.getProgress();
      const prevSrs: VocabSrsState | undefined = latestProgress.vocabSrs[currentCard.id];
      const nextSrs = advanceLeitner(prevSrs, isCorrect);
      const updated = storageService.saveVocabSrsResult(
        currentCard.id,
        nextSrs,
        isKnownBySrsBox(nextSrs)
      );
      setProgressSnapshot(updated);
      window.dispatchEvent(new Event('app-progress-updated'));

      if (isCorrect) {
        setCorrectCount((c) => c + 1);
      } else {
        setWrongItems((prev) =>
          prev.some((w) => w.id === currentCard.id) ? prev : [...prev, currentCard]
        );
      }

      if (currentIndex + 1 >= sessionCards.length) {
        setFinished(true);
      } else {
        setCurrentIndex((i) => i + 1);
        setShowAnswer(false);
      }
    },
    [currentCard, currentIndex, finished, sessionCards.length]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (finished || !currentCard) return;
      if (e.code === 'Space' && !showAnswer) {
        e.preventDefault();
        setShowAnswer(true);
      } else if (showAnswer && e.key === '1') {
        e.preventDefault();
        handleGrade(false);
      } else if (showAnswer && e.key === '2') {
        e.preventDefault();
        handleGrade(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finished, currentCard, showAnswer, handleGrade]);

  const startNewSession = (retryWrongOnly: boolean) => {
    if (retryWrongOnly && wrongItems.length > 0) {
      setOverridePool([...wrongItems]);
    } else {
      setOverridePool(null);
      setSessionSeed((s) => s + 1);
    }
    setCurrentIndex(0);
    setShowAnswer(false);
    setCorrectCount(0);
    setWrongItems([]);
    setFinished(false);
  };

  if (sessionCards.length === 0) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10">
        <EmptyState
          icon={<Brain className="h-6 w-6 text-[#047857] dark:text-[#34D399]" strokeWidth={1.85} aria-hidden="true" />}
          title="Không còn thẻ đến hạn hay thẻ mới trong bộ này!"
          description="Bạn có thể quay lại chọn bộ thẻ khác hoặc ôn thêm bằng Flashcard / Trắc nghiệm."
          action={
            <Link
              to={backToStudyUrl}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#047857] px-5 py-2.5 text-sm font-bold text-white"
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
          modeTitle="Chế độ Học (Leitner 5 hộp)"
          deckLabel={DECK_LABELS[filters.deck]}
          correctCount={correctCount}
          totalCount={sessionCards.length}
          wrongItems={wrongItems}
          extraMetricLabel="Quy tắc hộp thuộc"
          extraMetricValue="Hộp 4–5 = Đã thuộc"
          backToStudyUrl={backToStudyUrl}
          onRetryAll={() => startNewSession(false)}
          onRetryWrong={wrongItems.length > 0 ? () => startNewSession(true) : undefined}
        />
      </main>
    );
  }

  const cardSrs = progressSnapshot.vocabSrs[currentCard.id];
  const currentBox = cardSrs?.box ?? 1;
  const dueStatus = !cardSrs ? 'Thẻ mới' : isCardDue(cardSrs) ? 'Đến hạn ôn' : `Hộp ${currentBox}`;
  const pronounRole = getPronounRoleInfo(currentCard);
  const cleanNote = getCleanVocabNote(currentCard);
  const pct = Math.round(((currentIndex + 1) / sessionCards.length) * 100);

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
              Học Leitner: {DECK_LABELS[filters.deck]}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="neutral">{dueStatus}</Badge>
            <Badge variant="success" className="font-mono-num">
              Hộp {currentBox}/5
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-1.5">
          {([1, 2, 3, 4, 5] as const).map((b) => (
            <div
              key={b}
              className={`rounded-md py-1.5 text-center text-[11px] font-bold border ${
                b === currentBox
                  ? 'border-[#047857] bg-[#047857] text-white dark:bg-[#059669]'
                  : 'border-[var(--border-default)] bg-[var(--bg-surface-muted)] text-[var(--text-muted)]'
              }`}
            >
              Hộp {b} ({LEITNER_INTERVAL_DAYS[b]}ng)
            </div>
          ))}
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs font-semibold text-[var(--text-muted)]">
            <span className="font-mono-num">
              Thẻ {currentIndex + 1} / {sessionCards.length}
            </span>
            <span className="font-mono-num">Đúng trong phiên: {correctCount}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
            <div
              className="h-full rounded-full bg-[#047857] dark:bg-[#10B981] transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </Card>

      <Card variant="elevated" className="p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-default)]">
          <div className="flex flex-wrap items-center gap-2">
            <VocabPosBadge pos={currentCard.pos} />
            {pronounRole.displayLabel && (
              <span className="rounded-md border border-[#DDD6FE] bg-[#F5F3FF] text-[#5B21B6] dark:border-[#6D28D9] dark:bg-[#2E1065] dark:text-[#DDD6FE] px-2.5 py-0.5 text-xs font-bold">
                {pronounRole.displayLabel}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-1">
            {currentCard.lessonIds.map((lid) => (
              <LessonBadge key={lid} lessonId={lid} />
            ))}
          </div>
        </div>

        <div className="py-4 text-center space-y-3">
          <p className="font-editorial text-4xl sm:text-5xl font-bold text-[var(--text-primary)]">
            {currentCard.term}
          </p>
          {currentCard.collocation && (
            <p className="text-base font-medium text-[var(--text-secondary)]">
              ({currentCard.collocation})
            </p>
          )}
          <div className="flex justify-center pt-1">
            <SpeakButton text={currentCard.term} size="md" />
          </div>
        </div>

        {!showAnswer ? (
          <Button
            variant="secondary"
            size="lg"
            className="w-full"
            onClick={() => setShowAnswer(true)}
          >
            <Eye className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
            <span>Xem nghĩa &amp; tự kiểm tra (Space)</span>
          </Button>
        ) : (
          <div className="space-y-5 border-t border-[var(--border-default)] pt-5">
            <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface-muted)] p-5 text-center space-y-2.5">
              <p className="text-2xl font-bold text-[var(--text-primary)]">
                {currentCard.meaningVi}
              </p>
              {(currentCard.uncountable || currentCard.isPerson || currentCard.pluralForm || cleanNote) && (
                <div className="flex flex-wrap justify-center gap-1.5">
                  {currentCard.uncountable && <Badge variant="warning">Không đếm được</Badge>}
                  {currentCard.isPerson && <Badge variant="accent">Chỉ người</Badge>}
                  {currentCard.pluralForm && (
                    <Badge variant="neutral">Số nhiều: {currentCard.pluralForm}</Badge>
                  )}
                  {cleanNote && <Badge variant="neutral">{cleanNote}</Badge>}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleGrade(false)}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#DC2626] bg-[#FEF2F2] text-[#991B1B] dark:border-[#EF4444] dark:bg-[#450A0A] dark:text-[#FECACA] px-4 py-3 text-sm sm:text-base font-bold hover:opacity-90 cursor-pointer"
              >
                <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                <span>Chưa nhớ — Về Hộp 1 (1)</span>
              </button>
              <Button variant="success" size="lg" onClick={() => handleGrade(true)}>
                <Check className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                <span>
                  Đã nhớ — Lên Hộp {Math.min(5, !cardSrs ? 2 : currentBox + 1)} (2)
                </span>
              </Button>
            </div>
          </div>
        )}
      </Card>
    </main>
  );
}
