import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ListChecks,
  PencilLine,
  Scale,
  X,
  XCircle,
} from 'lucide-react';
import { resolveDeck, vocabCards } from '../data';
import { notifyProgressUpdated, storageService } from '../services/storage';
import { advanceLeitner, isKnownBySrsBox } from '../utils/leitner';
import { isTypingAnswerCorrect } from '../utils/vocabQuizGenerator';
import { buildTestSession, type TestQuestion } from '../utils/testGenerator';
import { IpaText } from '../components/IpaText';
import { PosBadge } from '../components/PosBadge';
import { SpeakButton } from '../components/SpeakButton';
import { StudyFallback } from '../components/StudyFallback';
import { StudySummary } from '../components/StudySummary';
import { StudyTopBar } from '../components/StudyTopBar';

const TEST_SIZE = 20;
const OPTION_KEYS = ['A', 'B', 'C', 'D'];

const TYPE_META: Record<TestQuestion['type'], { label: string; badge: string; icon: typeof ListChecks }> = {
  'multiple-choice': { label: 'Trắc nghiệm', badge: 'badge-brand', icon: ListChecks },
  'true-false': { label: 'Đúng / Sai', badge: 'badge-warning', icon: Scale },
  typing: { label: 'Tự luận', badge: 'badge-success', icon: PencilLine },
};

export function StudyTestPage() {
  const { deckId } = useParams();
  const deck = useMemo(() => resolveDeck(deckId, storageService.getProgress()), [deckId]);

  const initialQuestions = useMemo(
    () => (deck ? buildTestSession(deck.cards, vocabCards, TEST_SIZE) : []),
    [deck]
  );

  const [questions, setQuestions] = useState<TestQuestion[]>(() => initialQuestions);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState<Record<string, boolean>>({});
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [typingValue, setTypingValue] = useState('');
  const [typingResult, setTypingResult] = useState<boolean | null>(null);
  const [tfChoice, setTfChoice] = useState<boolean | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [lastCorrect, setLastCorrect] = useState(false);
  const [finished, setFinished] = useState(false);

  const resetRun = useCallback((nextQuestions: TestQuestion[]) => {
    setQuestions(nextQuestions);
    setCurrentIndex(0);
    setResults({});
    setSelectedOption(null);
    setTypingValue('');
    setTypingResult(null);
    setTfChoice(null);
    setSubmitted(false);
    setLastCorrect(false);
    setFinished(false);
  }, []);

  useEffect(() => {
    if (!deck) return;
    resetRun(initialQuestions);
    storageService.setLastDeck(deck.id);
  }, [deck, initialQuestions, resetRun]);

  const currentQuestion = questions[currentIndex];

  const recordAnswer = useCallback(
    (isCorrect: boolean) => {
      if (!currentQuestion || submitted) return;
      setSubmitted(true);
      setLastCorrect(isCorrect);

      const latest = storageService.getProgress();
      const nextSrs = advanceLeitner(latest.vocabSrs[currentQuestion.target.id], isCorrect);
      storageService.saveVocabSrsResult(
        currentQuestion.target.id,
        nextSrs,
        isKnownBySrsBox(nextSrs)
      );
      notifyProgressUpdated();
      setResults((prev) => ({ ...prev, [currentQuestion.id]: isCorrect }));
    },
    [currentQuestion, submitted]
  );

  const handleSelectOption = useCallback(
    (optionIndex: number) => {
      if (!currentQuestion || currentQuestion.type !== 'multiple-choice' || submitted) return;
      setSelectedOption(optionIndex);
      recordAnswer(optionIndex === currentQuestion.correctIndex);
    },
    [currentQuestion, recordAnswer, submitted]
  );

  const handleTrueFalse = useCallback(
    (choice: boolean) => {
      if (!currentQuestion || currentQuestion.type !== 'true-false' || submitted) return;
      setTfChoice(choice);
      recordAnswer(choice === currentQuestion.isTrue);
    },
    [currentQuestion, recordAnswer, submitted]
  );

  const handleTypingSubmit = useCallback(() => {
    if (!currentQuestion || currentQuestion.type !== 'typing' || submitted) return;
    const isCorrect = isTypingAnswerCorrect(typingValue, currentQuestion.target);
    setTypingResult(isCorrect);
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    recordAnswer(isCorrect);
  }, [currentQuestion, recordAnswer, submitted, typingValue]);

  const handleTypingSkip = useCallback(() => {
    if (!currentQuestion || currentQuestion.type !== 'typing' || submitted) return;
    setTypingValue('');
    setTypingResult(false);
    recordAnswer(false);
  }, [currentQuestion, recordAnswer, submitted]);

  const handleNext = useCallback(() => {
    if (!submitted) return;
    if (currentIndex + 1 >= questions.length) {
      storageService.recordSessionCompleted();
      notifyProgressUpdated();
      setFinished(true);
      return;
    }
    setCurrentIndex((index) => index + 1);
    setSelectedOption(null);
    setTypingValue('');
    setTypingResult(null);
    setTfChoice(null);
    setSubmitted(false);
    setLastCorrect(false);
  }, [currentIndex, questions.length, submitted]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (finished || !currentQuestion) return;
      const target = event.target instanceof HTMLElement ? event.target : null;
      const isTypingTarget =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (!submitted) {
        if (isTypingTarget) return;
        if (currentQuestion.type === 'multiple-choice') {
          const number = Number(event.key);
          if (Number.isInteger(number) && number >= 1 && number <= currentQuestion.options.length) {
            event.preventDefault();
            handleSelectOption(number - 1);
          }
        } else if (currentQuestion.type === 'true-false') {
          if (event.key === '1') {
            event.preventDefault();
            handleTrueFalse(true);
          } else if (event.key === '2') {
            event.preventDefault();
            handleTrueFalse(false);
          }
        }
        return;
      }

      if (event.key === 'Enter' || event.code === 'Space') {
        if (target?.closest('button, a') || isTypingTarget) return;
        event.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentQuestion, finished, handleNext, handleSelectOption, handleTrueFalse, submitted]);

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
        description="Chưa có từ nào để kiểm tra. Hãy chọn bộ thẻ khác hoặc quay lại sau khi có từ đến hạn."
        secondaryLabel="Xem thư viện"
        secondaryTo="/library"
      />
    );
  }

  if (finished) {
    const wrongCards = questions
      .filter((question) => results[question.id] !== true)
      .map((question) => question.target);
    const correctCount = questions.length - wrongCards.length;
    const typingQuestions = questions.filter((question) => question.type === 'typing');
    const typingCorrect = typingQuestions.filter((question) => results[question.id] === true).length;

    return (
      <div className="study-shell">
        <StudyTopBar
          deck={deck}
          modeLabel="Kiểm tra"
          progressPct={100}
          progressLabel={`${questions.length}/${questions.length} câu`}
        />
        <main className="study-main">
          <StudySummary
            modeTitle="Kiểm tra"
            deckId={deck.id}
            deckTitle={deck.title}
            correctCount={correctCount}
            totalCount={questions.length}
            wrongCards={wrongCards}
            extraLabel="Tự luận đúng"
            extraValue={
              typingQuestions.length > 0 ? `${typingCorrect}/${typingQuestions.length} câu` : '—'
            }
            retryWrongLabel={`Làm lại ${wrongCards.length} câu sai`}
            onRetryAll={() => resetRun(buildTestSession(deck.cards, vocabCards, TEST_SIZE))}
            onRetryWrong={
              wrongCards.length > 0
                ? () => resetRun(buildTestSession(wrongCards, vocabCards, TEST_SIZE))
                : undefined
            }
          />
        </main>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <StudyFallback
        deckId={deck.id}
        title="Không thể tạo bài kiểm tra"
        description="Bộ thẻ hiện tại chưa đủ dữ liệu để tạo câu hỏi. Hãy quay lại và thử lại."
      />
    );
  }

  const typeMeta = TYPE_META[currentQuestion.type];
  const TypeIcon = typeMeta.icon;
  const progressPct = questions.length > 0 ? (currentIndex / questions.length) * 100 : 0;
  const progressLabel = `${currentIndex + 1}/${questions.length} câu`;

  const englishVisible =
    currentQuestion.type === 'true-false' ||
    (currentQuestion.type === 'multiple-choice' &&
      (currentQuestion.direction === 'en-vi' || submitted)) ||
    (currentQuestion.type === 'typing' && submitted);

  const feedbackMessage = lastCorrect
    ? 'Chính xác!'
    : currentQuestion.type === 'multiple-choice'
      ? `Chưa đúng. Đáp án đúng: ${currentQuestion.options[currentQuestion.correctIndex]?.text}`
      : currentQuestion.type === 'typing'
        ? `Chưa đúng. Đáp án đúng: ${currentQuestion.target.term}`
        : currentQuestion.isTrue
          ? 'Chưa đúng. Nhận định này là Đúng.'
          : `Chưa đúng. “${currentQuestion.shownMeaning}” không phải nghĩa của “${currentQuestion.target.term}”.`;

  const feedbackExtra: string[] = [];
  if (currentQuestion.target.aliases.length > 0) {
    feedbackExtra.push(`Còn gọi: ${currentQuestion.target.aliases.join(', ')}`);
  }
  if (currentQuestion.target.collocation) {
    feedbackExtra.push(`Thường đi với: ${currentQuestion.target.collocation}`);
  }

  return (
    <div className="study-shell">
      <StudyTopBar
        deck={deck}
        modeLabel="Kiểm tra"
        progressPct={progressPct}
        progressLabel={progressLabel}
      />

      <main className="study-main">
        <div className="quiz-stage">
          <div className="quiz-card fade-up" key={currentQuestion.id}>
            <div className="quiz-meta">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`badge ${typeMeta.badge}`}>
                  <TypeIcon className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
                  {typeMeta.label}
                </span>
                {currentQuestion.type === 'multiple-choice' && (
                  <span className="badge badge-neutral">
                    {currentQuestion.direction === 'en-vi' ? 'Anh → Việt' : 'Việt → Anh'}
                  </span>
                )}
                <PosBadge pos={currentQuestion.target.pos} />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[12.5px] font-semibold text-[var(--text-3)] tabular">
                  Câu {currentIndex + 1}/{questions.length}
                </span>
                {englishVisible && <SpeakButton text={currentQuestion.target.term} />}
              </div>
            </div>

            {currentQuestion.type === 'multiple-choice' && (
              <>
                <span className="quiz-prompt-label">
                  {currentQuestion.direction === 'en-vi'
                    ? 'Chọn nghĩa tiếng Việt đúng'
                    : 'Chọn từ tiếng Anh đúng'}
                </span>
                <h1 className="quiz-prompt">{currentQuestion.prompt}</h1>
                {currentQuestion.direction === 'en-vi' && (
                  <IpaText ipa={currentQuestion.target.ipa} className="quiz-prompt-ipa" />
                )}

                <div className="choice-list">
                  {currentQuestion.options.map((option, index) => {
                    const selected = selectedOption === index;
                    let stateClass = '';
                    if (submitted) {
                      if (option.isCorrect) stateClass = 'is-correct';
                      else if (selected) stateClass = 'is-wrong';
                      else stateClass = 'is-dim';
                    }
                    return (
                      <button
                        key={`${option.id}-${index}`}
                        type="button"
                        disabled={submitted}
                        className={`choice-btn ${stateClass}`}
                        onClick={(event) => {
                          event.currentTarget.blur();
                          handleSelectOption(index);
                        }}
                      >
                        <span className="choice-key">{OPTION_KEYS[index]}</span>
                        <span className="flex-1">{option.text}</span>
                        {submitted && option.isCorrect && (
                          <Check className="h-5 w-5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
                        )}
                        {submitted && selected && !option.isCorrect && (
                          <X className="h-5 w-5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {currentQuestion.type === 'true-false' && (
              <>
                <span className="quiz-prompt-label">Xác định nghĩa của từ sau là đúng hay sai</span>
                <div className="tf-statement">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="tf-statement-term">{currentQuestion.target.term}</p>
                    <PosBadge pos={currentQuestion.target.pos} />
                  </div>
                  <IpaText ipa={currentQuestion.target.ipa} className="mt-1 block" />
                  <p className="tf-statement-meaning">{currentQuestion.shownMeaning}</p>
                </div>

                <div className="tf-row">
                  {[true, false].map((choice) => {
                    let stateClass = '';
                    if (submitted) {
                      if (choice === currentQuestion.isTrue) stateClass = 'is-correct';
                      else if (choice === tfChoice) stateClass = 'is-wrong';
                    }
                    return (
                      <button
                        key={String(choice)}
                        type="button"
                        disabled={submitted}
                        className={`tf-btn ${stateClass}`}
                        onClick={(event) => {
                          event.currentTarget.blur();
                          handleTrueFalse(choice);
                        }}
                      >
                        <span className="inline-flex items-center gap-2">
                          {choice ? (
                            <Check className="h-5 w-5" strokeWidth={2.4} aria-hidden="true" />
                          ) : (
                            <X className="h-5 w-5" strokeWidth={2.4} aria-hidden="true" />
                          )}
                          {choice ? 'Đúng' : 'Sai'}
                          <span className="kbd ml-1">{choice ? '1' : '2'}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {currentQuestion.type === 'typing' && (
              <form
                className="typing-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  handleTypingSubmit();
                }}
              >
                <span className="quiz-prompt-label">Nhập từ tiếng Anh có nghĩa</span>
                <h1 className="quiz-prompt">{currentQuestion.prompt}</h1>

                <div className="mt-5">
                  <input
                    key={currentQuestion.id}
                    type="text"
                    className={`typing-input ${
                      submitted ? (typingResult ? 'is-correct' : 'is-wrong') : ''
                    }`}
                    value={typingValue}
                    onChange={(event) => setTypingValue(event.target.value)}
                    placeholder="Nhập từ tiếng Anh..."
                    aria-label="Nhập từ tiếng Anh"
                    autoFocus
                    autoComplete="off"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    disabled={submitted}
                  />
                </div>

                {!submitted && (
                  <>
                    <div className="typing-actions">
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={typingValue.trim().length === 0}
                      >
                        Kiểm tra
                        <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                      <button type="button" className="btn btn-ghost" onClick={handleTypingSkip}>
                        Không biết
                      </button>
                    </div>
                    <p className="typing-hint">Không phân biệt chữ hoa, chữ thường. Chấp nhận cả từ đồng nghĩa.</p>
                  </>
                )}
              </form>
            )}

            {submitted && (
              <div className="fade-up">
                <div
                  role="status"
                  aria-live="polite"
                  className={`feedback-banner ${lastCorrect ? 'is-correct' : 'is-wrong'}`}
                >
                  {lastCorrect ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                  ) : (
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                  )}
                  <div className="min-w-0">
                    <p className="font-bold">{feedbackMessage}</p>
                    <p className="mt-1 text-[13.5px] opacity-90">
                      <strong>{currentQuestion.target.term}</strong>{' '}
                      <IpaText ipa={currentQuestion.target.ipa} className="opacity-80" /> —{' '}
                      {currentQuestion.target.meaning}
                    </p>
                    {feedbackExtra.length > 0 && (
                      <p className="mt-0.5 text-[12.5px] opacity-80">{feedbackExtra.join(' · ')}</p>
                    )}
                  </div>
                </div>

                <button type="button" className="btn btn-primary btn-lg btn-block mt-4" onClick={handleNext}>
                  {currentIndex + 1 >= questions.length ? 'Xem kết quả' : 'Câu tiếp theo'}
                  <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  <span className="kbd ml-1 hidden border-white/30 bg-white/15 text-white sm:inline-flex">
                    Enter
                  </span>
                </button>
              </div>
            )}
          </div>

          {!submitted && currentQuestion.type !== 'typing' && (
            <p className="mt-4 text-center text-[12.5px] text-[var(--text-3)]">
              {currentQuestion.type === 'multiple-choice' ? (
                <>
                  Chọn đáp án hoặc nhấn phím <span className="kbd">1</span>–<span className="kbd">4</span>
                </>
              ) : (
                <>
                  Nhấn <span className="kbd">1</span> cho Đúng hoặc <span className="kbd">2</span> cho Sai
                </>
              )}
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
