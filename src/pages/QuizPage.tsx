import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Clock, Layers, Play } from 'lucide-react';
import { LESSON_THEMES, MIXED_SCOPE_THEME } from '../constants/partOfSpeech';
import { getLessonById, getQuestionsForScope } from '../data';
import { Button, Card, EmptyState } from '../components/ui';
import { QuizRunner, type QuizMode } from '../components/QuizRunner';
import type { LessonId, QuizScopeId } from '../types';

const VALID_SCOPES: QuizScopeId[] = ['noun', 'pronoun', 'adjective', 'adverb', 'mixed'];

export function QuizPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const isValidScope = VALID_SCOPES.includes(lessonId as QuizScopeId);
  const scopeId = (isValidScope ? lessonId : 'noun') as QuizScopeId;

  const [mode, setMode] = useState<QuizMode>('practice');
  const [started, setStarted] = useState(false);

  if (!isValidScope) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12">
        <EmptyState
          icon={<Layers className="h-6 w-6" strokeWidth={1.85} aria-hidden="true" />}
          title="Không tìm thấy bộ đề"
          description="Đường dẫn bài tập không hợp lệ. Vui lòng quay về trang chủ."
          action={
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-sm font-bold text-white"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
              <span>Về trang chủ</span>
            </Link>
          }
        />
      </main>
    );
  }

  const lesson = scopeId === 'mixed' ? undefined : getLessonById(scopeId as LessonId);
  const questions = getQuestionsForScope(scopeId);
  const isMixed = scopeId === 'mixed';
  const theme = isMixed ? MIXED_SCOPE_THEME : LESSON_THEMES[scopeId as LessonId];

  const pageTitle = isMixed
    ? 'Bài Tổng hợp 4 loại từ (Phần B, câu 11–30)'
    : `Bài tập ${lesson?.title ?? theme.nameVi}${scopeId === 'adverb' ? ' (Phần A)' : ''}`;

  const defaultPassScore = lesson?.passingScore ?? Math.ceil(questions.length * 0.8);
  const defaultSelfNote =
    lesson?.selfAssessmentNote ??
    (isMixed
      ? 'Đúng từ 16/20 câu trở lên là bạn đã phân biệt tốt cả 4 loại từ: Danh từ, Đại từ, Tính từ và Trạng từ.'
      : `Mục tiêu nắm chắc bài: đạt từ ${defaultPassScore}/${questions.length} câu trở lên.`);

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 space-y-6">
      <Card
        className={`p-5 flex flex-wrap items-center justify-between gap-3 ${
          !isMixed && 'accentLeft' in theme ? theme.accentLeft : ''
        }`}
      >
        <div>
          <Link
            to={lesson ? `/lesson/${lesson.id}` : '/'}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
            <span>{lesson ? `Quay lại lý thuyết ${lesson.title}` : 'Quay về trang chủ'}</span>
          </Link>
          <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            {pageTitle}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {scopeId === 'adverb' && (
            <Link
              to="/quiz/mixed"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:opacity-90"
            >
              <Layers className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
              <span>Chuyển sang Phần B (Tổng hợp 20 câu)</span>
            </Link>
          )}
          {started && (
            <Button size="sm" variant="outline" onClick={() => setStarted(false)}>
              Đổi chế độ làm bài
            </Button>
          )}
        </div>
      </Card>

      {!started ? (
        <Card variant="elevated" className="p-6 sm:p-8 space-y-6">
          <div>
            <span className={`inline-block rounded-md border px-2.5 py-0.5 text-xs font-bold ${theme.badge}`}>
              {questions.length} câu trắc nghiệm A / B / C / D
            </span>
            <h2 className="font-editorial mt-2 text-2xl font-bold text-[var(--text-primary)]">
              Chọn chế độ làm bài
            </h2>
            <p className="mt-1 reading-measure text-[var(--text-secondary)]">{theme.description}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              type="button"
              aria-pressed={mode === 'practice'}
              onClick={() => setMode('practice')}
              className={`rounded-xl border p-5 text-left transition-colors cursor-pointer ${
                mode === 'practice'
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]/50 ring-2 ring-[var(--accent-primary)]/30'
                  : 'border-[var(--border-default)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-lg text-[var(--text-primary)] mb-1.5">
                <BookOpen className="h-5 w-5 text-[var(--accent-text)]" strokeWidth={1.85} aria-hidden="true" />
                <span>Chế độ Luyện tập</span>
              </div>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Không giới hạn thời gian. Chọn đáp án xong sẽ hiện <strong>đúng / sai ngay</strong>{' '}
                kèm giải thích tiếng Việt và bản dịch (nếu có).
              </p>
            </button>

            <button
              type="button"
              aria-pressed={mode === 'test'}
              onClick={() => setMode('test')}
              className={`rounded-xl border p-5 text-left transition-colors cursor-pointer ${
                mode === 'test'
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]/50 ring-2 ring-[var(--accent-primary)]/30'
                  : 'border-[var(--border-default)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-lg text-[var(--text-primary)] mb-1.5">
                <Clock className="h-5 w-5 text-[#B45309] dark:text-[#FBBF24]" strokeWidth={1.85} aria-hidden="true" />
                <span>Chế độ Kiểm tra (Tính giờ)</span>
              </div>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Tính giờ <strong>30 giây / câu</strong> ({Math.round((questions.length * 30) / 60)} phút{' '}
                cho {questions.length} câu). Chỉ hiện kết quả, danh sách câu sai và mức tự đánh giá sau khi nộp bài.
              </p>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStarted(true)}
              className={`inline-flex min-h-[48px] items-center gap-2 rounded-xl px-6 py-3 text-base font-bold transition-colors cursor-pointer ${
                isMixed
                  ? 'bg-[#1C1917] text-[#FAF7F2] hover:bg-[#292524] dark:bg-[#F5F2EB] dark:text-[#141210] dark:hover:bg-[#E7E2D8]'
                  : `${theme.bgSolid} ${theme.bgSolidHover} text-white`
              }`}
            >
              <Play className="h-5 w-5 fill-current" strokeWidth={1.85} aria-hidden="true" />
              <span>
                Bắt đầu {mode === 'practice' ? 'Luyện tập' : 'Kiểm tra'} ({questions.length} câu)
              </span>
            </button>
          </div>
        </Card>
      ) : (
        <QuizRunner
          title={pageTitle}
          scopeId={scopeId}
          questions={questions}
          mode={mode}
          passingScore={defaultPassScore}
          selfAssessmentNote={defaultSelfNote}
          onExit={() => setStarted(false)}
        />
      )}
    </main>
  );
}
