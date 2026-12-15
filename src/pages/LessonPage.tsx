import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, CheckSquare, Library, Sparkles } from 'lucide-react';
import { LESSON_THEMES } from '../constants/partOfSpeech';
import { getLessonById, getQuestionsForScope, getVocabByLesson } from '../data';
import { storageService } from '../services/storage';
import { Card, EmptyState, Tabs } from '../components/ui';
import { QuickCheckCard } from '../components/QuickCheckCard';
import {
  ExtraReferenceTablesView,
  LessonSectionView,
  TheoryBlockList,
} from '../components/TheoryContent';
import { VocabList } from '../components/VocabList';

type MobileTab = 'theory' | 'practice' | 'vocab';

export function LessonPage() {
  const { id } = useParams<{ id: string }>();
  const lesson = getLessonById(id);

  const [mobileTab, setMobileTab] = useState<MobileTab>('theory');
  const [desktopView, setDesktopView] = useState<'study' | 'vocab'>('study');
  const [activeSectionId, setActiveSectionId] = useState<string>('');

  useEffect(() => {
    if (lesson) {
      storageService.setLastLesson(lesson.id);
      const firstWithQuestions =
        lesson.sections.find((s) => s.quickCheckQuestionIds.length > 0)?.id ??
        lesson.sections[0]?.id ??
        '';
      setActiveSectionId(firstWithQuestions);
      setMobileTab('theory');
      setDesktopView('study');
    }
  }, [lesson]);

  const lessonQuestions = useMemo(
    () => (lesson ? getQuestionsForScope(lesson.id) : []),
    [lesson]
  );

  const lessonVocab = useMemo(
    () => (lesson ? getVocabByLesson(lesson.id) : []),
    [lesson]
  );

  if (!lesson) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12">
        <EmptyState
          icon={<BookOpen className="h-6 w-6" strokeWidth={1.85} aria-hidden="true" />}
          title="Không tìm thấy bài học"
          description="Đường dẫn bài học không tồn tại. Vui lòng quay lại trang chủ để chọn bài học."
          action={
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-sm font-bold text-white"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
              <span>Quay về trang chủ</span>
            </Link>
          }
        />
      </main>
    );
  }

  const theme = LESSON_THEMES[lesson.id];

  const activeSection = lesson.sections.find((s) => s.id === activeSectionId);
  const tryNowQuestions = useMemo(() => {
    const matched = lessonQuestions.filter((q) => q.sectionId === activeSectionId);
    if (matched.length > 0) return matched.slice(0, 3);
    return lessonQuestions.slice(0, 3);
  }, [lessonQuestions, activeSectionId]);

  const theoryAndQuickCheckContent = (
    <div className="space-y-6">
      <div className={`rounded-xl border ${theme.border} ${theme.bgSoft} ${theme.accentLeft} p-5 sm:p-6`}>
        <h2 className={`font-editorial text-xl font-bold mb-3 ${theme.text}`}>Tóm tắt bài học</h2>
        <TheoryBlockList blocks={lesson.summaryBlocks} markClassName={theme.markBg} />
      </div>

      <Card className="p-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
          Mục lục bài học (bấm để nhảy nhanh)
        </p>
        <div className="flex flex-wrap gap-2">
          {lesson.sections.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              onClick={() => setActiveSectionId(sec.id)}
              className={`inline-flex min-h-[40px] items-center rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                activeSectionId === sec.id
                  ? `${theme.border} ${theme.bgSoft} ${theme.text}`
                  : 'border-[var(--border-default)] bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {sec.title}
            </a>
          ))}
        </div>
      </Card>

      {lesson.sections.map((sec) => (
        <LessonSectionView
          key={sec.id}
          section={sec}
          lessonId={lesson.id}
          isActive={activeSectionId === sec.id}
          onFocusSection={setActiveSectionId}
        />
      ))}

      <ExtraReferenceTablesView lesson={lesson} />

      <Card className={`p-6 space-y-4 ${theme.border}`}>
        <div className="space-y-2">
          <h2 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
            Bài tập đầy đủ ({lessonQuestions.length} câu)
          </h2>
          <p className="reading-measure text-[var(--text-secondary)]">
            Hoàn thành toàn bộ câu hỏi của bài {lesson.title} ở chế độ Luyện tập (xem đáp án ngay)
            hoặc Kiểm tra tính giờ (30 giây/câu).
          </p>
          {lesson.selfAssessmentNote && (
            <p className="rounded-lg bg-[var(--bg-surface-muted)] p-3.5 text-sm text-[var(--text-secondary)] border border-[var(--border-default)]">
              <strong className="text-[var(--text-primary)]">Gợi ý tự đánh giá:</strong>{' '}
              {lesson.selfAssessmentNote}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to={`/quiz/${lesson.id}`}
            className={`inline-flex min-h-[46px] items-center gap-2 rounded-lg px-5 py-2.5 text-sm sm:text-base font-bold text-white transition-colors ${theme.bgSolid} ${theme.bgSolidHover}`}
          >
            <span>Làm bài tập đầy đủ ({lessonQuestions.length} câu)</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
          </Link>

          {lesson.id === 'adverb' && (
            <Link
              to="/quiz/mixed"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[#1C1917] dark:bg-[#F5F2EB] px-5 py-2.5 text-sm sm:text-base font-bold text-[#FAF7F2] dark:text-[#141210] hover:opacity-90"
            >
              <span>Làm Phần B: Tổng hợp 4 loại từ (20 câu)</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
            </Link>
          )}
        </div>
      </Card>
    </div>
  );

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-5">
      <Card className={`p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${theme.accentLeft}`}>
        <div className="space-y-1">
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
            <span>Trang chủ</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className={`rounded-md px-2.5 py-0.5 text-xs font-extrabold text-white ${theme.bgSolid}`}>
              Bài 0{lesson.order}
            </span>
            <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              {lesson.title}{' '}
              <span className="text-lg font-normal text-[var(--text-muted)]">
                ({lesson.englishTitle})
              </span>
            </h1>
          </div>
        </div>

        <div className="hidden lg:block">
          <Tabs
            ariaLabel="Chế độ xem bài học"
            variant="segmented"
            value={desktopView}
            onChange={setDesktopView}
            items={[
              {
                id: 'study',
                label: 'Lý thuyết & Thử ngay',
                icon: <BookOpen className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />,
              },
              {
                id: 'vocab',
                label: 'Từ vựng bài này',
                badge: lessonVocab.length,
                icon: <Library className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />,
              },
            ]}
          />
        </div>
      </Card>

      {/* Thanh Tab trên Mobile — nằm gọn trong luồng trang để không va chạm header trên 320-430px và xoay ngang */}
      <div className="lg:hidden rounded-xl border border-[var(--border-default)] overflow-hidden bg-[var(--bg-surface)]">
        <Tabs
          ariaLabel="Chuyển mục học trên di động"
          variant="underline"
          value={mobileTab}
          onChange={setMobileTab}
          items={[
            {
              id: 'theory',
              label: 'Lý thuyết',
              icon: <BookOpen className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />,
            },
            {
              id: 'practice',
              label: 'Luyện tập',
              icon: <CheckSquare className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />,
            },
            {
              id: 'vocab',
              label: 'Từ vựng',
              icon: <Library className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />,
            },
          ]}
        />
      </div>

      {/* DESKTOP VIEW */}
      <div className="hidden lg:block">
        {desktopView === 'vocab' ? (
          <VocabList items={lessonVocab} fixedLessonId={lesson.id} />
        ) : (
          <div className="grid grid-cols-12 gap-6 items-start">
            <div className="col-span-7 xl:col-span-8">{theoryAndQuickCheckContent}</div>

            <aside className="col-span-5 xl:col-span-4 sticky top-20 space-y-4">
              <Card className={`p-5 space-y-4 ${theme.border}`}>
                <div className="flex items-start justify-between gap-2 border-b border-[var(--border-default)] pb-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className={`h-4 w-4 ${theme.text}`} strokeWidth={1.85} aria-hidden="true" />
                      <h2 className="font-editorial text-xl font-bold text-[var(--text-primary)]">
                        Thử ngay
                      </h2>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5 truncate">
                      {activeSection ? `Đang xem: ${activeSection.title}` : 'Câu hỏi thực hành nhanh'}
                    </p>
                  </div>
                  <Link
                    to={`/quiz/${lesson.id}`}
                    className={`shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-bold border ${theme.border} ${theme.bgSoft} ${theme.text}`}
                  >
                    Đủ {lessonQuestions.length} câu →
                  </Link>
                </div>

                <div className="space-y-3 max-h-[calc(100dvh-14rem)] overflow-y-auto pr-1">
                  {tryNowQuestions.map((q) => (
                    <QuickCheckCard
                      key={q.id}
                      question={q}
                      scopeId={q.part === 'B' ? 'mixed' : lesson.id}
                    />
                  ))}
                </div>
              </Card>
            </aside>
          </div>
        )}
      </div>

      {/* MOBILE VIEW */}
      <div className="lg:hidden">
        {mobileTab === 'theory' && theoryAndQuickCheckContent}

        {mobileTab === 'practice' && (
          <div className="space-y-4">
            <div
              className={`rounded-xl border ${theme.border} ${theme.bgSoft} p-4 flex items-center justify-between gap-3`}
            >
              <div>
                <h2 className="font-bold text-[var(--text-primary)]">Thử nhanh các câu trong bài</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Muốn làm đủ {lessonQuestions.length} câu hoặc thi tính giờ?
                </p>
              </div>
              <Link
                to={`/quiz/${lesson.id}`}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold text-white shrink-0 whitespace-nowrap ${theme.bgSolid}`}
              >
                Làm đủ bài →
              </Link>
            </div>
            {lessonQuestions.slice(0, 6).map((q) => (
              <QuickCheckCard
                key={q.id}
                question={q}
                scopeId={q.part === 'B' ? 'mixed' : lesson.id}
              />
            ))}
          </div>
        )}

        {mobileTab === 'vocab' && <VocabList items={lessonVocab} fixedLessonId={lesson.id} />}
      </div>
    </main>
  );
}
