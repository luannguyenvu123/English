import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  RotateCcw,
  XCircle,
  Trophy,
  AlertTriangle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { LESSON_THEMES } from '../constants/partOfSpeech';
import { storageService } from '../services/storage';
import { Button, Card } from './ui';
import { LessonBadge } from './PosBadge';
import { SpeakButton } from './SpeakButton';
import type { OptionKey, Question, QuizScopeId } from '../types';

export type QuizMode = 'practice' | 'test';

interface QuizRunnerProps {
  title: string;
  scopeId: QuizScopeId;
  questions: Question[];
  mode: QuizMode;
  passingScore?: number;
  selfAssessmentNote?: string;
  isRetryMistakes?: boolean;
  onExit?: () => void;
}

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function QuizRunner({
  title,
  scopeId,
  questions,
  mode,
  passingScore,
  selfAssessmentNote,
  isRetryMistakes = false,
  onExit,
}: QuizRunnerProps) {
  const [activeQuestions, setActiveQuestions] = useState<Question[]>(questions);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, OptionKey>>({});
  const [submitted, setSubmitted] = useState(false);

  const totalSeconds = activeQuestions.length * 30;
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    setActiveQuestions(questions);
    setCurrentIndex(0);
    setAnswers({});
    setSubmitted(false);
    setSecondsLeft(questions.length * 30);
    setElapsedSeconds(0);
  }, [questions, mode]);

  useEffect(() => {
    if (submitted || activeQuestions.length === 0) return;

    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      if (mode === 'test') {
        setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [mode, submitted, activeQuestions.length]);

  useEffect(() => {
    if (mode === 'test' && secondsLeft === 0 && !submitted && activeQuestions.length > 0) {
      handleSubmitTest();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, mode, submitted]);

  const currentQuestion = activeQuestions[currentIndex];
  const answeredCount = Object.keys(answers).length;

  const wrongQuestions = useMemo(
    () => activeQuestions.filter((q) => answers[q.id] !== q.answer),
    [activeQuestions, answers]
  );

  const correctCount = activeQuestions.length - wrongQuestions.length;

  const getQuestionScope = (q: Question): QuizScopeId => {
    if (q.lessonId === 'adverb' && q.part === 'B') return 'mixed';
    return q.lessonId;
  };

  const handleSelectOption = (option: OptionKey) => {
    if (!currentQuestion || submitted) return;
    if (mode === 'practice' && answers[currentQuestion.id]) return;

    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: option }));

    if (mode === 'practice') {
      const isCorrect = option === currentQuestion.answer;
      storageService.recordQuestionResult(getQuestionScope(currentQuestion), currentQuestion.id, isCorrect);
      window.dispatchEvent(new Event('app-progress-updated'));
    }
  };

  const handleSubmitTest = () => {
    if (submitted) return;
    setSubmitted(true);

    const wrongIds: string[] = [];
    for (const q of activeQuestions) {
      const isCorrect = answers[q.id] === q.answer;
      if (!isCorrect) wrongIds.push(q.id);
      storageService.recordQuestionResult(getQuestionScope(q), q.id, isCorrect);
    }

    storageService.recordQuizAttempt({
      id: `${Date.now()}`,
      scopeId,
      mode: isRetryMistakes ? 'retry-mistakes' : mode,
      score: activeQuestions.length - wrongIds.length,
      total: activeQuestions.length,
      durationSeconds: elapsedSeconds,
      wrongQuestionIds: wrongIds,
      completedAt: new Date().toISOString(),
    });
    window.dispatchEvent(new Event('app-progress-updated'));
  };

  const handleRetryWrongOnly = () => {
    if (wrongQuestions.length === 0) return;
    setActiveQuestions(wrongQuestions);
    setCurrentIndex(0);
    setAnswers({});
    setSubmitted(false);
    setSecondsLeft(wrongQuestions.length * 30);
    setElapsedSeconds(0);
  };

  const handleRestartAll = () => {
    setActiveQuestions(questions);
    setCurrentIndex(0);
    setAnswers({});
    setSubmitted(false);
    setSecondsLeft(questions.length * 30);
    setElapsedSeconds(0);
  };

  if (!currentQuestion) return null;

  if (submitted) {
    const targetPass = passingScore ?? Math.ceil(activeQuestions.length * 0.8);
    const passed = correctCount >= targetPass;
    const pct = Math.round((correctCount / activeQuestions.length) * 100);

    return (
      <div className="space-y-6">
        <Card variant="elevated" className="p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-default)] pb-5">
            <div className="flex items-center gap-3.5">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl border ${
                  passed
                    ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46] dark:border-[#047857] dark:bg-[#052E16] dark:text-[#A7F3D0]'
                    : 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E] dark:border-[#B45309] dark:bg-[#451A03] dark:text-[#FDE68A]'
                }`}
              >
                {passed ? (
                  <Trophy className="h-6 w-6" strokeWidth={1.85} aria-hidden="true" />
                ) : (
                  <AlertTriangle className="h-6 w-6" strokeWidth={1.85} aria-hidden="true" />
                )}
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Kết quả {mode === 'test' ? 'Kiểm tra' : 'Luyện tập'}
                </span>
                <h2 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
                  {title}
                </h2>
              </div>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="font-mono-num text-4xl font-bold text-[var(--text-primary)]">
                {correctCount}/{activeQuestions.length}
              </span>
              <span className="font-mono-num text-lg font-bold text-[var(--text-muted)]">
                ({pct}%)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-[var(--bg-surface-muted)] p-3.5 border border-[var(--border-default)]">
              <span className="block text-xs text-[var(--text-muted)] font-semibold">
                Thời gian làm
              </span>
              <span className="font-mono-num text-lg font-bold text-[var(--text-primary)]">
                {formatSeconds(elapsedSeconds)}
              </span>
            </div>
            <div className="rounded-xl bg-[#ECFDF5] dark:bg-[#052E16] p-3.5 border border-[#A7F3D0] dark:border-[#047857]">
              <span className="block text-xs text-[#065F46] dark:text-[#A7F3D0] font-semibold">
                Số câu đúng
              </span>
              <span className="font-mono-num text-lg font-bold text-[#065F46] dark:text-[#ECFDF5]">
                {correctCount} câu
              </span>
            </div>
            <div className="rounded-xl bg-[#FEF2F2] dark:bg-[#450A0A] p-3.5 border border-[#FECACA] dark:border-[#DC2626]">
              <span className="block text-xs text-[#991B1B] dark:text-[#FECACA] font-semibold">
                Số câu sai / bỏ trống
              </span>
              <span className="font-mono-num text-lg font-bold text-[#991B1B] dark:text-[#FEF2F2]">
                {wrongQuestions.length} câu
              </span>
            </div>
          </div>

          <div
            className={`rounded-xl border p-4 ${
              passed
                ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46] dark:border-[#047857] dark:bg-[#052E16] dark:text-[#A7F3D0]'
                : 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E] dark:border-[#B45309] dark:bg-[#451A03] dark:text-[#FDE68A]'
            }`}
          >
            <p className="font-bold text-base mb-1 flex items-center gap-1.5">
              {passed ? (
                <CheckCircle2 className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
              ) : (
                <AlertTriangle className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
              )}
              <span>
                {passed
                  ? `Đạt yêu cầu (từ ${targetPass}/${activeQuestions.length} câu trở lên)!`
                  : `Cần ôn thêm (mục tiêu từ ${targetPass}/${activeQuestions.length} câu trở lên).`}
              </span>
            </p>
            <p className="text-sm leading-relaxed">
              {selfAssessmentNote ??
                'Những câu làm sai đã được lưu tự động vào Sổ câu sai để bạn ôn lại bất cứ lúc nào.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {wrongQuestions.length > 0 && (
              <Button variant="danger" size="md" onClick={handleRetryWrongOnly}>
                <RotateCcw className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
                <span>Làm lại {wrongQuestions.length} câu sai</span>
              </Button>
            )}
            <Button variant="outline" size="md" onClick={handleRestartAll}>
              <RotateCcw className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
              <span>Làm lại toàn bộ</span>
            </Button>
            {onExit && (
              <Button variant="secondary" size="md" onClick={onExit}>
                Xong
              </Button>
            )}
          </div>
        </Card>

        {wrongQuestions.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-editorial text-xl font-bold text-[var(--text-primary)]">
              Chi tiết các câu sai ({wrongQuestions.length} câu)
            </h3>
            {wrongQuestions.map((q) => {
              const userChoice = answers[q.id];
              return (
                <Card
                  key={q.id}
                  className="border-[#FECACA] dark:border-[#DC2626] p-5 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num text-xs font-bold text-[var(--text-muted)]">
                        Câu {q.numberInSource}
                      </span>
                      <LessonBadge lessonId={q.lessonId} />
                    </div>
                    <SpeakButton text={q.stem.replace('______', q.options[q.answer])} />
                  </div>

                  <p className="text-base font-semibold text-[var(--text-primary)]">{q.stem}</p>

                  <div className="flex flex-wrap gap-2.5 text-sm">
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#FEF2F2] dark:bg-[#450A0A] px-2.5 py-1 text-[#991B1B] dark:text-[#FECACA] border border-[#FECACA] dark:border-[#DC2626]">
                      <XCircle className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                      <span>
                        Bạn chọn:{' '}
                        <strong>
                          {userChoice ? `(${userChoice}) ${q.options[userChoice]}` : 'Chưa chọn'}
                        </strong>
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#ECFDF5] dark:bg-[#052E16] px-2.5 py-1 text-[#065F46] dark:text-[#A7F3D0] border border-[#A7F3D0] dark:border-[#047857]">
                      <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                      <span>
                        Đáp án đúng:{' '}
                        <strong>
                          ({q.answer}) {q.options[q.answer]}
                        </strong>
                      </span>
                    </span>
                  </div>

                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed bg-[var(--bg-surface-muted)] rounded-lg p-3">
                    <strong className="text-[var(--text-primary)]">Giải thích:</strong>{' '}
                    {q.explanationVi}
                  </p>
                  {q.translationVi && (
                    <p className="text-xs text-[var(--text-muted)]">Dịch: {q.translationVi}</p>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  const selectedForCurrent = answers[currentQuestion.id];
  const showImmediateFeedback = mode === 'practice' && Boolean(selectedForCurrent);
  const isCurrentCorrect = selectedForCurrent === currentQuestion.answer;
  const qTheme = LESSON_THEMES[currentQuestion.lessonId];

  return (
    <div className="space-y-5">
      <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-3">
          <span className="font-mono-num text-sm font-bold text-[var(--text-primary)]">
            Câu {currentIndex + 1} / {activeQuestions.length}
          </span>
          <span className="font-mono-num text-xs font-medium text-[var(--text-muted)]">
            Đã chọn {answeredCount}/{activeQuestions.length}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`font-mono-num inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-bold ${
              mode === 'test' && secondsLeft <= 30
                ? 'bg-[#FEF2F2] text-[#991B1B] dark:bg-[#450A0A] dark:text-[#FECACA] animate-pulse'
                : 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
            }`}
          >
            <Clock className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
            <span>
              {mode === 'test'
                ? `Còn ${formatSeconds(secondsLeft)}`
                : formatSeconds(elapsedSeconds)}
            </span>
          </div>

          <Button variant="secondary" size="sm" onClick={handleSubmitTest}>
            {mode === 'test' ? 'Nộp bài' : 'Xem tổng kết'}
          </Button>
        </div>
      </Card>

      <div className="flex flex-wrap gap-2 sm:gap-1.5">
        {activeQuestions.map((q, idx) => {
          const ans = answers[q.id];
          const isCurrent = idx === currentIndex;
          let dotClass =
            'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)]';
          if (mode === 'practice' && ans) {
            dotClass =
              ans === q.answer
                ? 'border-[#047857] bg-[#047857] text-white'
                : 'border-[#B91C1C] bg-[#B91C1C] text-white';
          } else if (ans) {
            dotClass =
              'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-text)] font-bold';
          }

          return (
            <button
              key={q.id}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              aria-label={`Chuyển đến câu ${idx + 1}`}
              className={`font-mono-num h-11 w-11 sm:h-9 sm:w-9 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${dotClass} ${
                isCurrent ? 'ring-2 ring-[var(--accent-primary)] ring-offset-1 ring-offset-[var(--bg-page)]' : ''
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      <Card variant="elevated" className="p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-default)]">
          <div className="flex items-center gap-2">
            <span className={`font-mono-num rounded-md border px-2.5 py-0.5 text-xs font-bold ${qTheme.badge}`}>
              Câu gốc #{currentQuestion.numberInSource}
            </span>
            <LessonBadge lessonId={currentQuestion.lessonId} />
          </div>
          <SpeakButton
            text={
              showImmediateFeedback
                ? currentQuestion.stem.replace('______', currentQuestion.options[currentQuestion.answer])
                : currentQuestion.stem
            }
          />
        </div>

        <p className="text-lg sm:text-xl font-semibold text-[var(--text-primary)] leading-relaxed">
          {currentQuestion.stem}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {OPTION_KEYS.map((key) => {
            const isSelected = selectedForCurrent === key;
            const isRightOption = currentQuestion.answer === key;

            let optionClass =
              'border-[var(--border-default)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:border-[var(--border-strong)]';

            if (showImmediateFeedback) {
              if (isRightOption) {
                optionClass =
                  'border-[#059669] bg-[#ECFDF5] text-[#065F46] font-bold dark:bg-[#052E16] dark:text-[#A7F3D0] dark:border-[#10B981]';
              } else if (isSelected) {
                optionClass =
                  'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B] dark:bg-[#450A0A] dark:text-[#FECACA] dark:border-[#EF4444]';
              } else {
                optionClass =
                  'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-muted)] opacity-55';
              }
            } else if (isSelected) {
              optionClass =
                'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-text)] font-bold ring-2 ring-[var(--accent-primary)]/30';
            }

            return (
              <button
                key={key}
                type="button"
                disabled={showImmediateFeedback}
                onClick={() => handleSelectOption(key)}
                className={`flex min-h-[52px] items-center justify-between gap-3 rounded-xl border p-3.5 text-left text-base transition-colors cursor-pointer disabled:cursor-default ${optionClass}`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span className="font-mono-num flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-current/25 bg-[var(--bg-surface)]/80 text-sm font-bold">
                    {key}
                  </span>
                  <span className="leading-snug">{currentQuestion.options[key]}</span>
                </span>
                {showImmediateFeedback && isRightOption && (
                  <CheckCircle2 className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
                )}
                {showImmediateFeedback && isSelected && !isRightOption && (
                  <XCircle className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {showImmediateFeedback && (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-xl border p-4 space-y-1.5 ${
              isCurrentCorrect
                ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46] dark:border-[#047857] dark:bg-[#052E16] dark:text-[#A7F3D0]'
                : 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] dark:border-[#DC2626] dark:bg-[#450A0A] dark:text-[#FECACA]'
            }`}
          >
            <div className="flex items-center gap-2 font-bold text-base">
              {isCurrentCorrect ? (
                <>
                  <CheckCircle2 className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span>Chính xác! Đáp án ({currentQuestion.answer})</span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span>
                    Chưa đúng — Đáp án đúng là ({currentQuestion.answer}){' '}
                    {currentQuestion.options[currentQuestion.answer]}
                  </span>
                </>
              )}
            </div>
            <p className="text-sm sm:text-base leading-relaxed">{currentQuestion.explanationVi}</p>
            {currentQuestion.translationVi && (
              <p className="text-sm opacity-90">→ Dịch: {currentQuestion.translationVi}</p>
            )}
          </div>
        )}

        <div className="sticky bottom-0 z-20 -mx-5 sm:mx-0 px-5 sm:px-0 pt-3 safe-sticky-bottom sm:pb-0 bg-[var(--bg-surface)]/95 sm:bg-transparent border-t border-[var(--border-default)] flex items-center justify-between gap-3">
          <Button
            variant="outline"
            size="md"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
            <span>Câu trước</span>
          </Button>

          {currentIndex < activeQuestions.length - 1 ? (
            <Button
              variant="secondary"
              size="md"
              onClick={() => setCurrentIndex((i) => Math.min(activeQuestions.length - 1, i + 1))}
            >
              <span>Câu tiếp theo</span>
              <ChevronRight className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
            </Button>
          ) : (
            <Button variant="success" size="md" onClick={handleSubmitTest}>
              <span>Hoàn thành &amp; Xem kết quả</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
