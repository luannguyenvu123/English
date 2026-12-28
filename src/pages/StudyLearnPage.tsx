import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Brain,
  Check,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import { resolveDeck, vocabCards } from '../data';
import { notifyProgressUpdated, storageService } from '../services/storage';
import { advanceLeitner, buildLearnQueue, isKnownBySrsBox } from '../utils/leitner';
import {
  buildMultipleChoiceQuestion,
  shuffleWithRng,
  type MultipleChoiceQuestion,
} from '../utils/vocabQuizGenerator';
import type { VocabCard } from '../types';
import { EmptyState } from '../components/EmptyState';
import { IpaText } from '../components/IpaText';
import { PosBadge } from '../components/PosBadge';
import { SpeakButton } from '../components/SpeakButton';
import { StudyFallback } from '../components/StudyFallback';
import { StudySummary } from '../components/StudySummary';
import { StudyTopBar } from '../components/StudyTopBar';

const SESSION_SIZE = 15;
const OPTION_KEYS = ['A', 'B', 'C', 'D'];

interface QueueItem {
  uid: string;
  card: VocabCard;
  attempt: number;
}

function makeQueue(cards: VocabCard[]): QueueItem[] {
  return cards.map((card, index) => ({ uid: `${card.id}-0-${index}`, card, attempt: 0 }));
}

export function StudyLearnPage() {
  const { deckId } = useParams();
  const deck = useMemo(() => resolveDeck(deckId, storageService.getProgress()), [deckId]);

  const initialPool = useMemo(() => {
    if (!deck) return [];
    const progress = storageService.getProgress();
    return buildLearnQueue(deck.cards, progress.vocabSrs, new Date(), SESSION_SIZE);
  }, [deck]);

  const [targets, setTargets] = useState<VocabCard[]>(() => initialPool);
  const [queue, setQueue] = useState<QueueItem[]>(() => makeQueue(initialPool));
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [firstResults, setFirstResults] = useState<Record<string, boolean>>({});
  const [answeredCount, setAnsweredCount] = useState(0);
  const [retryAnswered, setRetryAnswered] = useState(0);
  const [finished, setFinished] = useState(false);

  const resetSession = useCallback((pool: VocabCard[], shouldShuffle: boolean) => {
    const nextTargets = (shouldShuffle ? shuffleWithRng(pool) : pool).slice(0, SESSION_SIZE);
    setTargets(nextTargets);
    setQueue(makeQueue(nextTargets));
    setSelectedIndex(null);
    setFirstResults({});
    setAnsweredCount(0);
    setRetryAnswered(0);
    setFinished(false);
  }, []);

  useEffect(() => {
    if (!deck) return;
    resetSession(initialPool, false);
    storageService.setLastDeck(deck.id);
  }, [deck, initialPool, resetSession]);

  const currentItem = queue[0];

  const question = useMemo<MultipleChoiceQuestion | null>(() => {
    if (!deck || !currentItem) return null;
    const direction = Math.random() < 0.55 ? 'en-vi' : 'vi-en';
    return buildMultipleChoiceQuestion(currentItem.card, deck.cards, vocabCards, direction, Math.random);
  }, [currentItem, deck]);

  const handleSelect = useCallback(
    (optionIndex: number) => {
      if (!question || !currentItem || selectedIndex !== null) return;

      const isCorrect = optionIndex === question.correctIndex;
      setSelectedIndex(optionIndex);
      setAnsweredCount((count) => count + 1);

      if (currentItem.attempt === 0) {
        const latest = storageService.getProgress();
        const nextSrs = advanceLeitner(latest.vocabSrs[currentItem.card.id], isCorrect);
        storageService.saveVocabSrsResult(currentItem.card.id, nextSrs, isKnownBySrsBox(nextSrs));
        notifyProgressUpdated();
        setFirstResults((prev) => ({ ...prev, [currentItem.card.id]: isCorrect }));

        if (!isCorrect) {
          setQueue((prev) => {
            const rest = prev.slice(1);
            const retryItem: QueueItem = {
              uid: `${currentItem.card.id}-retry-${Date.now()}`,
              card: currentItem.card,
              attempt: 1,
            };
            const insertAt = Math.min(rest.length, 2);
            return [prev[0], ...rest.slice(0, insertAt), retryItem, ...rest.slice(insertAt)];
          });
        }
      } else {
        setRetryAnswered((count) => count + 1);
      }
    },
    [currentItem, question, selectedIndex]
  );

  const handleNext = useCallback(() => {
    if (selectedIndex === null) return;
    if (queue.length <= 1) {
      storageService.recordSessionCompleted();
      notifyProgressUpdated();
      setFinished(true);
      return;
    }
    setQueue((prev) => prev.slice(1));
    setSelectedIndex(null);
  }, [queue.length, selectedIndex]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (finished || !question) return;
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (selectedIndex === null) {
        const number = Number(event.key);
        if (Number.isInteger(number) && number >= 1 && number <= question.options.length) {
          event.preventDefault();
          handleSelect(number - 1);
        }
        return;
      }

      if (event.key === 'Enter' || event.code === 'Space') {
        if (target?.closest('button, a')) return;
        event.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finished, handleNext, handleSelect, question, selectedIndex]);

  if (!deck) {
    return (
      <StudyFallback
        title="Không tìm thấy bộ thẻ"
        description="Bộ thẻ này không tồn tại. Hãy quay lại thư viện để chọn bộ thẻ khác."
        primaryLabel="Về thư viện"
        primaryTo="/library"
      />
    );
  }

  if (deck.cards.length === 0) {
    return (
      <StudyFallback
        deckId={deck.id}
        title="Bộ thẻ này đang trống"
        description="Chưa có từ nào để học. Hãy chọn bộ thẻ khác hoặc quay lại sau khi có từ đến hạn."
        secondaryLabel="Xem thư viện"
        secondaryTo="/library"
      />
    );
  }

  if (finished) {
    const wrongCards = targets.filter((card) => firstResults[card.id] !== true);
    const correctCount = targets.length - wrongCards.length;

    return (
      <div className="study-shell">
        <StudyTopBar
          deck={deck}
          modeLabel="Học"
          progressPct={100}
          progressLabel={`${targets.length}/${targets.length} từ`}
        />
        <main className="study-main">
          <StudySummary
            modeTitle="Học"
            deckId={deck.id}
            deckTitle={deck.title}
            correctCount={correctCount}
            totalCount={targets.length}
            wrongCards={wrongCards}
            extraLabel="Câu luyện lại"
            extraValue={`${retryAnswered} câu`}
            retryWrongLabel={`Học lại ${wrongCards.length} từ chưa nhớ`}
            onRetryAll={() => resetSession(deck.cards, true)}
            onRetryWrong={wrongCards.length > 0 ? () => resetSession(wrongCards, true) : undefined}
          />
        </main>
      </div>
    );
  }

  if (queue.length === 0 || !question || !currentItem) {
    return (
      <div className="study-shell">
        <StudyTopBar deck={deck} modeLabel="Học" progressPct={0} progressLabel={`0/${SESSION_SIZE} từ`} />
        <main className="study-main flex items-center justify-center">
          <div className="w-full max-w-[580px]">
            <EmptyState
              icon={<CheckCircle2 className="h-6 w-6" strokeWidth={2} aria-hidden="true" />}
              title="Bộ thẻ này đã được ôn xong hôm nay"
              description="Không còn từ nào đến hạn hoặc từ mới trong bộ này. Bạn vẫn có thể luyện lại toàn bộ để củng cố trí nhớ."
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <button type="button" className="btn btn-primary" onClick={() => resetSession(deck.cards, true)}>
                    <RotateCcw className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    Luyện toàn bộ bộ thẻ
                  </button>
                  <Link to={`/sets/${deck.id}`} className="btn btn-outline">
                    Về bộ thẻ
                  </Link>
                </div>
              }
            />
          </div>
        </main>
      </div>
    );
  }

  const isAnswered = selectedIndex !== null;
  const isCorrect = isAnswered && selectedIndex === question.correctIndex;
  const firstDone = Object.keys(firstResults).length;
  const progressPct = targets.length > 0 ? (firstDone / targets.length) * 100 : 0;
  const progressLabel = `${firstDone}/${targets.length} từ`;
  const questionNumber = answeredCount + (isAnswered ? 0 : 1);
  const correctText = question.options[question.correctIndex]?.text ?? '';
  const isRetry = currentItem.attempt > 0;

  const feedbackExtra: string[] = [];
  if (question.target.aliases.length > 0) {
    feedbackExtra.push(`Còn gọi: ${question.target.aliases.join(', ')}`);
  }
  if (question.target.collocation) {
    feedbackExtra.push(`Thường đi với: ${question.target.collocation}`);
  }

  return (
    <div className="study-shell">
      <StudyTopBar
        deck={deck}
        modeLabel="Học"
        progressPct={progressPct}
        progressLabel={progressLabel}
      />

      <main className="study-main">
        <div className="quiz-stage">
          <div className="quiz-card fade-up" key={currentItem.uid}>
            <div className="quiz-meta">
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge badge-brand">
                  <Brain className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
                  {question.direction === 'en-vi' ? 'Anh → Việt' : 'Việt → Anh'}
                </span>
                <PosBadge pos={question.target.pos} />
                {isRetry && (
                  <span className="badge badge-warning">
                    <Sparkles className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
                    Luyện lại
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[12.5px] font-semibold text-[var(--text-3)] tabular">
                  Câu {questionNumber}
                </span>
                {(question.direction === 'en-vi' || isAnswered) && (
                  <SpeakButton text={question.target.term} />
                )}
              </div>
            </div>

            <span className="quiz-prompt-label">
              {question.direction === 'en-vi'
                ? 'Chọn nghĩa tiếng Việt đúng'
                : 'Chọn từ tiếng Anh đúng'}
            </span>
            <h1 className="quiz-prompt">{question.prompt}</h1>
            {question.direction === 'en-vi' && (
              <IpaText ipa={question.target.ipa} className="quiz-prompt-ipa" />
            )}

            <div className="choice-list">
              {question.options.map((option, index) => {
                const selected = selectedIndex === index;
                let stateClass = '';
                if (isAnswered) {
                  if (option.isCorrect) stateClass = 'is-correct';
                  else if (selected) stateClass = 'is-wrong';
                  else stateClass = 'is-dim';
                }
                return (
                  <button
                    key={`${option.id}-${index}`}
                    type="button"
                    disabled={isAnswered}
                    className={`choice-btn ${stateClass}`}
                    onClick={(event) => {
                      event.currentTarget.blur();
                      handleSelect(index);
                    }}
                  >
                    <span className="choice-key">{OPTION_KEYS[index]}</span>
                    <span className="flex-1">{option.text}</span>
                    {isAnswered && option.isCorrect && (
                      <Check className="h-5 w-5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
                    )}
                    {isAnswered && selected && !option.isCorrect && (
                      <X className="h-5 w-5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>

            {isAnswered && (
              <div className="fade-up">
                <div
                  role="status"
                  aria-live="polite"
                  className={`feedback-banner ${isCorrect ? 'is-correct' : 'is-wrong'}`}
                >
                  {isCorrect ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                  ) : (
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                  )}
                  <div className="min-w-0">
                    <p className="font-bold">
                      {isCorrect ? 'Chính xác!' : `Chưa đúng. Đáp án đúng: ${correctText}`}
                    </p>
                    <p className="mt-1 text-[13.5px] opacity-90">
                      <strong>{question.target.term}</strong>{' '}
                      <IpaText ipa={question.target.ipa} className="opacity-80" /> —{' '}
                      {question.target.meaning}
                    </p>
                    {feedbackExtra.length > 0 && (
                      <p className="mt-0.5 text-[12.5px] opacity-80">{feedbackExtra.join(' · ')}</p>
                    )}
                  </div>
                </div>

                <button type="button" className="btn btn-primary btn-lg btn-block mt-4" onClick={handleNext}>
                  {queue.length <= 1 ? 'Xem kết quả' : 'Tiếp tục'}
                  <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  <span className="kbd ml-1 hidden border-white/30 bg-white/15 text-white sm:inline-flex">
                    Enter
                  </span>
                </button>
              </div>
            )}
          </div>

          {!isAnswered && (
            <p className="mt-4 text-center text-[12.5px] text-[var(--text-3)]">
              Chọn đáp án hoặc nhấn phím <span className="kbd">1</span>–<span className="kbd">4</span>
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
