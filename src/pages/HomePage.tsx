import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  FlipHorizontal,
  Layers,
  Library,
  Play,
} from 'lucide-react';
import { LESSON_THEMES } from '../constants/partOfSpeech';
import { getQuestionsForScope, getVocabByLesson, lessons, vocabList } from '../data';
import { storageService } from '../services/storage';
import { countDueCards } from '../utils/leitner';
import { Badge, Button, Card } from '../components/ui';
import type { UserProgress } from '../types';

export function HomePage() {
  const [progress, setProgress] = useState<UserProgress>(() => storageService.getProgress());

  useEffect(() => {
    const sync = () => setProgress(storageService.getProgress());
    window.addEventListener('app-progress-updated', sync);
    return () => window.removeEventListener('app-progress-updated', sync);
  }, []);

  const continueLessonId = progress.lastLessonId ?? 'noun';
  const continueTheme = LESSON_THEMES[continueLessonId];

  const mixedQuestions = getQuestionsForScope('mixed');
  const mixedDoneCount = progress.correctQuestionIdsByLesson.mixed?.length ?? 0;
  const dueVocabCount = countDueCards(vocabList, progress.vocabSrs);
  const vocabKnownPct = vocabList.length
    ? Math.round((progress.knownVocabIds.length / vocabList.length) * 100)
    : 0;

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-9 space-y-10">
      {/* Dải mở đầu dạng Bàn học bất đối xứng (8/4), bỏ kiểu Hero + 3 ô landing page */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <Card className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="accent">Lộ trình TOEIC Part 5 cho người mất gốc</Badge>
              {progress.lastLessonId && (
                <Badge variant="neutral">Đang học: {continueTheme.nameVi}</Badge>
              )}
            </div>

            <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[var(--text-primary)] leading-tight">
              Học chắc 4 loại từ cốt lõi, luyện tập ngay cạnh lý thuyết
            </h1>

            <p className="reading-measure text-[var(--text-secondary)]">
              Lý thuyết tiếng Việt dễ hiểu, ví dụ có phát âm chuẩn Mỹ và bản dịch ẩn/hiện, làm câu hỏi{' '}
              <strong className="font-semibold text-[var(--text-primary)]">Thử ngay</strong> song song
              khi đọc để nhớ lâu ngay tại chỗ.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[var(--border-default)]">
            <Link
              to={`/lesson/${continueLessonId}`}
              className={`inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm sm:text-base font-bold text-white transition-colors ${continueTheme.bgSolid} ${continueTheme.bgSolidHover}`}
            >
              <Play className="h-4 w-4 fill-current" strokeWidth={1.85} aria-hidden="true" />
              <span>
                {progress.lastLessonId
                  ? `Tiếp tục học: ${continueTheme.nameVi}`
                  : 'Bắt đầu bài 1: Danh từ'}
              </span>
            </Link>

            <Link to="/study">
              <Button variant="outline" size="md">
                <FlipHorizontal className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
                <span>Mở Flashcard</span>
              </Button>
            </Link>
          </div>
        </Card>

        {/* Sổ ôn từ vựng hôm nay */}
        <Card variant="muted" className="lg:col-span-4 p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Ôn tập ngắt quãng
              </span>
              <Badge variant={dueVocabCount > 0 ? 'warning' : 'success'}>
                Hôm nay cần ôn: {dueVocabCount} thẻ
              </Badge>
            </div>

            <h2 className="font-editorial text-2xl font-bold text-[var(--text-primary)] leading-snug">
              Flashcard &amp; Từ vựng
            </h2>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
                <span>Đã thuộc</span>
                <span className="font-mono-num">
                  {progress.knownVocabIds.length}/{vocabList.length} ({vocabKnownPct}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface)] border border-[var(--border-default)]">
                <div
                  className="h-full rounded-full bg-[#047857] dark:bg-[#10B981] transition-all"
                  style={{ width: `${vocabKnownPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5">
            <Link
              to={dueVocabCount > 0 ? '/study/learn?deck=due' : '/study/learn?deck=unknown'}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#047857] hover:bg-[#065F46] dark:bg-[#059669] dark:hover:bg-[#10B981] px-4 py-2.5 text-sm font-bold text-white transition-colors"
            >
              <Brain className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
              <span>{dueVocabCount > 0 ? `Ôn ngay (${dueVocabCount} thẻ)` : 'Học thẻ mới ngay'}</span>
            </Link>
            <Link to="/study" className="w-full">
              <Button variant="outline" size="md" className="w-full">
                <span>Chọn bộ thẻ &amp; 4 chế độ</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </Card>
      </section>

      {/* Mục lục 4 bài học ngữ pháp — Sổ tay có vạch màu nhận diện bên trái */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-default)] pb-2.5">
          <h2 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
            4 Bài học ngữ pháp nền tảng
          </h2>
          <span className="text-xs font-semibold text-[var(--text-muted)]">
            Mỗi loại từ có một mã màu riêng xuyên suốt toàn bộ ứng dụng
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lessons.map((lesson) => {
            const theme = LESSON_THEMES[lesson.id];
            const scopeQuestions = getQuestionsForScope(lesson.id);
            const doneCount = progress.correctQuestionIdsByLesson[lesson.id]?.length ?? 0;
            const pct = scopeQuestions.length
              ? Math.round((doneCount / scopeQuestions.length) * 100)
              : 0;

            const lessonVocab = getVocabByLesson(lesson.id);
            const knownVocabCount = lessonVocab.filter((v) =>
              progress.knownVocabIds.includes(v.id)
            ).length;

            return (
              <Card
                key={lesson.id}
                className={`p-5 sm:p-6 flex flex-col justify-between gap-5 ${theme.accentLeft}`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-num text-xs font-bold text-[var(--text-muted)]">
                          0{lesson.order}
                        </span>
                        <span className={`rounded border px-2 py-0.5 text-xs font-bold ${theme.badge}`}>
                          {theme.shortTag}
                        </span>
                      </div>
                      <h3 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
                        {lesson.title}{' '}
                        <span className="text-base font-normal text-[var(--text-muted)]">
                          ({lesson.englishTitle})
                        </span>
                      </h3>
                    </div>

                    {pct === 100 && (
                      <Badge variant="success">
                        <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                        <span>Hoàn thành</span>
                      </Badge>
                    )}
                  </div>

                  <p className="text-sm sm:text-[15px] text-[var(--text-secondary)] leading-relaxed">
                    {theme.description}
                  </p>

                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)]">
                      <span>
                        Trắc nghiệm đúng:{' '}
                        <strong className="font-mono-num text-[var(--text-primary)]">
                          {doneCount}/{scopeQuestions.length}
                        </strong>{' '}
                        ({pct}%)
                      </span>
                      <span>
                        Từ đã thuộc:{' '}
                        <strong className="font-mono-num text-[var(--text-primary)]">
                          {knownVocabCount}/{lessonVocab.length}
                        </strong>
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
                      <div
                        className={`h-full rounded-full transition-all ${theme.bgSolid}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-[var(--border-default)]">
                  <Link
                    to={`/lesson/${lesson.id}`}
                    className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold text-white transition-colors ${theme.bgSolid} ${theme.bgSolidHover}`}
                  >
                    <BookOpen className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
                    <span>Vào học lý thuyết</span>
                  </Link>
                  <Link
                    to={`/quiz/${lesson.id}`}
                    className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border ${theme.border} ${theme.bgSoft} px-4 py-2 text-sm font-bold ${theme.text} hover:opacity-90`}
                  >
                    <span>Làm bài ({scopeQuestions.length} câu)</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Dải công cụ ôn tập dạng danh sách bảng sổ tay */}
      <section className="space-y-3">
        <h2 className="font-editorial text-xl font-bold text-[var(--text-primary)]">
          Thực hành &amp; Tra cứu nhanh
        </h2>

        <Card className="divide-y divide-[var(--border-default)] overflow-hidden">
          <Link
            to="/quiz/mixed"
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:px-6 hover:bg-[var(--bg-surface-muted)]/60 transition-colors"
          >
            <div className="flex items-start sm:items-center gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]">
                <Layers className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-[var(--text-primary)]">
                    Bài Tổng hợp 4 loại từ
                  </h3>
                  <Badge variant="neutral">Phần B • Câu 11–30</Badge>
                </div>
                <p className="text-sm text-[var(--text-secondary)]">
                  20 câu trộn lẫn Danh từ, Đại từ, Tính từ và Trạng từ để kiểm tra phản xạ tổng hợp.
                </p>
              </div>
            </div>
            <span className="font-mono-num text-sm font-bold text-[var(--accent-text)] shrink-0 inline-flex items-center gap-1">
              <span>
                {mixedDoneCount}/{mixedQuestions.length} câu đúng
              </span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
            </span>
          </Link>

          <Link
            to="/mistakes"
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:px-6 hover:bg-[var(--bg-surface-muted)]/60 transition-colors"
          >
            <div className="flex items-start sm:items-center gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] dark:border-[#991B1B] dark:bg-[#450A0A] dark:text-[#FECACA]">
                <AlertCircle className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-[var(--text-primary)]">Sổ câu sai</h3>
                  <Badge variant={progress.mistakeQuestionIds.length > 0 ? 'danger' : 'success'}>
                    {progress.mistakeQuestionIds.length} câu cần ôn
                  </Badge>
                </div>
                <p className="text-sm text-[var(--text-secondary)]">
                  Gom mọi câu từng làm sai ở tất cả bài để xem lại giải thích và làm lại cho tới khi đúng.
                </p>
              </div>
            </div>
            <span className="text-sm font-bold text-[var(--text-primary)] shrink-0 inline-flex items-center gap-1">
              <span>Mở sổ ôn lại</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
            </span>
          </Link>

          <Link
            to="/vocab"
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:px-6 hover:bg-[var(--bg-surface-muted)]/60 transition-colors"
          >
            <div className="flex items-start sm:items-center gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]">
                <Library className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-[var(--text-primary)]">
                    Kho từ vựng toàn bộ
                  </h3>
                  <Badge variant="neutral">{vocabList.length} mục từ</Badge>
                </div>
                <p className="text-sm text-[var(--text-secondary)]">
                  Tra cứu, nghe phát âm en-US, lọc theo bài học / loại từ và bấm “Học bộ này” sang Flashcard.
                </p>
              </div>
            </div>
            <span className="font-mono-num text-sm font-bold text-[var(--text-primary)] shrink-0 inline-flex items-center gap-1">
              <span>Đã thuộc {progress.knownVocabIds.length} từ</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
            </span>
          </Link>
        </Card>
      </section>
    </main>
  );
}
