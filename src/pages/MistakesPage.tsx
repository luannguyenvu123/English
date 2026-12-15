import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Play, Trash2 } from 'lucide-react';
import { LESSON_THEMES } from '../constants/partOfSpeech';
import { getQuestionById } from '../data';
import { storageService } from '../services/storage';
import { Badge, Button, Card, EmptyState } from '../components/ui';
import { LessonBadge } from '../components/PosBadge';
import { QuickCheckCard } from '../components/QuickCheckCard';
import { QuizRunner } from '../components/QuizRunner';
import type { LessonId, Question } from '../types';

export function MistakesPage() {
  const [mistakeIds, setMistakeIds] = useState<string[]>(
    () => storageService.getProgress().mistakeQuestionIds
  );
  const [lessonFilter, setLessonFilter] = useState<LessonId | 'all'>('all');
  const [isQuizMode, setIsQuizMode] = useState(false);

  const mistakeQuestions = useMemo(() => {
    return mistakeIds
      .map((id) => getQuestionById(id))
      .filter((q): q is Question => Boolean(q));
  }, [mistakeIds]);

  const filteredQuestions = useMemo(() => {
    if (lessonFilter === 'all') return mistakeQuestions;
    return mistakeQuestions.filter((q) => q.lessonId === lessonFilter);
  }, [mistakeQuestions, lessonFilter]);

  const refreshMistakes = () => {
    setMistakeIds(storageService.getProgress().mistakeQuestionIds);
  };

  const handleRemove = (qId: string) => {
    const next = storageService.removeMistake(qId);
    setMistakeIds(next.mistakeQuestionIds);
    window.dispatchEvent(new Event('app-progress-updated'));
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 space-y-6">
      <Card className="border-[#FECACA] dark:border-[#991B1B] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
            <span>Trang chủ</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] dark:border-[#991B1B] dark:bg-[#450A0A] dark:text-[#FECACA] shrink-0">
              <AlertCircle className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                Sổ câu sai
              </h1>
              <p className="text-sm text-[var(--text-secondary)]">
                Hiện có <strong className="font-mono-num">{mistakeQuestions.length}</strong> câu cần
                ôn lại. Khi bạn làm đúng, câu sẽ tự động được gỡ khỏi sổ.
              </p>
            </div>
          </div>
        </div>

        {filteredQuestions.length > 0 && !isQuizMode && (
          <Button variant="danger" size="md" onClick={() => setIsQuizMode(true)} className="shrink-0">
            <Play className="h-4 w-4 fill-current" strokeWidth={1.85} aria-hidden="true" />
            <span>Làm lại {filteredQuestions.length} câu này</span>
          </Button>
        )}
      </Card>

      {isQuizMode && filteredQuestions.length > 0 ? (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => {
              refreshMistakes();
              setIsQuizMode(false);
            }}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
            <span>Quay lại danh sách Sổ câu sai</span>
          </button>

          <QuizRunner
            title="Ôn tập Sổ câu sai"
            scopeId="mixed"
            questions={filteredQuestions}
            mode="practice"
            isRetryMistakes={true}
            onExit={() => {
              refreshMistakes();
              setIsQuizMode(false);
            }}
          />
        </div>
      ) : mistakeQuestions.length === 0 ? (
        <EmptyState
          icon={
            <CheckCircle2
              className="h-6 w-6 text-[#047857] dark:text-[#34D399]"
              strokeWidth={1.85}
              aria-hidden="true"
            />
          }
          title="Sổ câu sai đang trống!"
          description="Bạn chưa có câu sai nào cần ôn lại, hoặc đã làm đúng hết các câu sai trước đó."
          action={
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1C1917] dark:bg-[#F5F2EB] px-5 py-2.5 text-sm font-bold text-[#FAF7F2] dark:text-[#141210]"
            >
              Quay lại học bài
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setLessonFilter('all')}
              className={`min-h-[44px] sm:min-h-[36px] rounded-lg px-3.5 py-2 text-xs font-bold border transition-colors cursor-pointer ${
                lessonFilter === 'all'
                  ? 'bg-[#1C1917] text-[#FAF7F2] border-[#1C1917] dark:bg-[#F5F2EB] dark:text-[#141210] dark:border-[#F5F2EB]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-default)] hover:bg-[var(--bg-surface-muted)]'
              }`}
            >
              Tất cả ({mistakeQuestions.length})
            </button>
            {(['noun', 'pronoun', 'adjective', 'adverb'] as LessonId[]).map((lid) => {
              const count = mistakeQuestions.filter((q) => q.lessonId === lid).length;
              if (count === 0) return null;
              const t = LESSON_THEMES[lid];
              return (
                <button
                  key={lid}
                  type="button"
                  onClick={() => setLessonFilter(lid)}
                  className={`min-h-[44px] sm:min-h-[36px] rounded-lg px-3.5 py-2 text-xs font-bold border transition-colors cursor-pointer ${
                    lessonFilter === lid
                      ? `${t.bgSolid} text-white border-transparent`
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-default)] hover:bg-[var(--bg-surface-muted)]'
                  }`}
                >
                  {t.nameVi} ({count})
                </button>
              );
            })}
          </div>

          <div className="space-y-4">
            {filteredQuestions.map((q) => (
              <Card key={q.id} variant="muted" className="space-y-2.5 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <LessonBadge lessonId={q.lessonId} />
                    {q.part === 'B' && <Badge variant="neutral">Phần B Tổng hợp</Badge>}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemove(q.id)}
                    className="inline-flex min-h-[44px] sm:min-h-[34px] items-center gap-1 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 sm:px-2.5 py-1 text-xs font-semibold text-[var(--text-muted)] hover:text-[#B91C1C] dark:hover:text-[#FCA5A5] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
                    <span>Gỡ khỏi sổ</span>
                  </button>
                </div>

                <QuickCheckCard
                  question={q}
                  scopeId={q.part === 'B' ? 'mixed' : q.lessonId}
                  indexLabel={`Câu #${q.numberInSource}`}
                />
              </Card>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
