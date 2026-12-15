import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Brain,
  CheckCircle2,
  Clock,
  Filter,
  FlipHorizontal,
  Grid2x2,
  HelpCircle,
  Layers,
  Star,
} from 'lucide-react';
import { getPosLabelVi, LESSON_THEMES } from '../constants/partOfSpeech';
import { vocabList } from '../data';
import { storageService } from '../services/storage';
import { countDueCards } from '../utils/leitner';
import {
  buildStudySearchString,
  DECK_LABELS,
  filterVocabDeck,
  parseDeckFiltersFromSearch,
  type DeckId,
} from '../utils/studyDeck';
import { Badge, Card, Select } from '../components/ui';
import type { LessonId, UserProgress, VocabType } from '../types';

const DECK_LIST: { id: DeckId; subtitle: string }[] = [
  { id: 'all', subtitle: 'Toàn bộ từ vựng đã chuẩn hóa' },
  { id: 'noun', subtitle: 'Từ vựng bài Danh từ' },
  { id: 'pronoun', subtitle: 'Đại từ & bảng 5 dạng biến đổi' },
  { id: 'adjective', subtitle: 'Tính từ & cặp hay nhầm' },
  { id: 'adverb', subtitle: 'Trạng từ & liên kết từ' },
  { id: 'unknown', subtitle: 'Các thẻ bạn chưa đánh dấu thuộc' },
  { id: 'starred', subtitle: 'Các thẻ bạn đã gắn sao để lưu ý' },
  { id: 'due', subtitle: 'Các thẻ đã đến hạn ôn Leitner hôm nay' },
];

export function StudyHubPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [progress, setProgress] = useState<UserProgress>(() => storageService.getProgress());

  const initial = useMemo(() => parseDeckFiltersFromSearch(searchParams), [searchParams]);
  const [selectedDeck, setSelectedDeck] = useState<DeckId>(initial.deck);
  const [posFilter, setPosFilter] = useState<string>(initial.pos ?? 'all');
  const [groupFilter, setGroupFilter] = useState<string>(initial.group ?? 'all');
  const [typeFilter, setTypeFilter] = useState<'all' | VocabType>(initial.type ?? 'all');

  useEffect(() => {
    const parsed = parseDeckFiltersFromSearch(searchParams);
    setSelectedDeck(parsed.deck);
    setPosFilter(parsed.pos ?? 'all');
    setGroupFilter(parsed.group ?? 'all');
    setTypeFilter(parsed.type ?? 'all');
  }, [searchParams]);

  useEffect(() => {
    const sync = () => setProgress(storageService.getProgress());
    window.addEventListener('app-progress-updated', sync);
    return () => window.removeEventListener('app-progress-updated', sync);
  }, []);

  const syncSearchParams = (next: {
    deck?: DeckId;
    pos?: string;
    group?: string;
    type?: 'all' | VocabType;
  }) => {
    const query = buildStudySearchString({
      deck: next.deck ?? selectedDeck,
      pos: next.pos ?? posFilter,
      group: next.group ?? groupFilter,
      type: next.type ?? typeFilter,
    });
    setSearchParams(new URLSearchParams(query), { replace: true });
  };

  const deckStats = useMemo(() => {
    const map: Record<DeckId, { total: number; known: number }> = {
      all: { total: 0, known: 0 },
      noun: { total: 0, known: 0 },
      pronoun: { total: 0, known: 0 },
      adjective: { total: 0, known: 0 },
      adverb: { total: 0, known: 0 },
      unknown: { total: 0, known: 0 },
      starred: { total: 0, known: 0 },
      due: { total: 0, known: 0 },
    };

    for (const d of DECK_LIST) {
      const items = filterVocabDeck(vocabList, progress, { deck: d.id });
      const known = items.filter((i) => progress.knownVocabIds.includes(i.id)).length;
      map[d.id] = { total: items.length, known };
    }
    return map;
  }, [progress]);

  const baseDeckItems = useMemo(
    () => filterVocabDeck(vocabList, progress, { deck: selectedDeck }),
    [progress, selectedDeck]
  );

  const availablePos = useMemo(() => {
    return Array.from(new Set(baseDeckItems.map((i) => i.pos))).sort();
  }, [baseDeckItems]);

  const availableGroups = useMemo(() => {
    return Array.from(new Set(baseDeckItems.map((i) => i.group).filter(Boolean)));
  }, [baseDeckItems]);

  const finalDeckItems = useMemo(
    () =>
      filterVocabDeck(vocabList, progress, {
        deck: selectedDeck,
        pos: posFilter,
        group: groupFilter,
        type: typeFilter,
      }),
    [progress, selectedDeck, posFilter, groupFilter, typeFilter]
  );

  const dueCountAll = useMemo(
    () => countDueCards(vocabList, progress.vocabSrs),
    [progress.vocabSrs]
  );

  const queryString = buildStudySearchString({
    deck: selectedDeck,
    pos: posFilter,
    group: groupFilter,
    type: typeFilter,
  });

  const canStartAny = finalDeckItems.length > 0;
  const canStartQuiz = finalDeckItems.length >= 1;
  const canStartMatch = finalDeckItems.length >= 2;

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
      <Card className="p-5 sm:p-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] mb-2"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
          <span>Quay về trang chủ</span>
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)] shrink-0">
              <Layers className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                Flashcard &amp; Luyện từ vựng
              </h1>
              <p className="text-sm text-[var(--text-secondary)]">
                Chọn bộ thẻ bạn muốn học, lọc thêm nếu cần, rồi chọn 1 trong 4 chế độ bên dưới.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="warning" className="py-1.5 px-3">
              <Clock className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
              <span>Hôm nay cần ôn: {dueCountAll} thẻ</span>
            </Badge>
            <Badge variant="success" className="py-1.5 px-3">
              <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
              <span className="font-mono-num">
                Đã thuộc: {progress.knownVocabIds.length}/{vocabList.length}
              </span>
            </Badge>
          </div>
        </div>
      </Card>

      {/* Bước 1: Chọn bộ thẻ */}
      <section className="space-y-3">
        <h2 className="font-editorial text-xl font-bold text-[var(--text-primary)]">
          1. Chọn bộ thẻ
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {DECK_LIST.map((deck) => {
            const stat = deckStats[deck.id];
            const pct = stat.total > 0 ? Math.round((stat.known / stat.total) * 100) : 0;
            const isSelected = selectedDeck === deck.id;
            const isLesson =
              deck.id === 'noun' ||
              deck.id === 'pronoun' ||
              deck.id === 'adjective' ||
              deck.id === 'adverb';
            const lessonTheme = isLesson ? LESSON_THEMES[deck.id as LessonId] : null;

            return (
              <button
                key={deck.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  setSelectedDeck(deck.id);
                  setPosFilter('all');
                  setGroupFilter('all');
                  setTypeFilter('all');
                  syncSearchParams({ deck: deck.id, pos: 'all', group: 'all', type: 'all' });
                }}
                className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]/50 ring-2 ring-[var(--accent-primary)]/30'
                    : `${lessonTheme ? `${lessonTheme.border} ${lessonTheme.accentLeft}` : 'border-[var(--border-default)]'} bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-muted)]/50`
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-sm font-bold ${
                        lessonTheme ? lessonTheme.text : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {DECK_LABELS[deck.id]}
                    </span>
                    {deck.id === 'starred' && (
                      <Star className="h-4 w-4 text-[#B45309] dark:text-[#FBBF24] fill-current shrink-0" aria-hidden="true" />
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">{deck.subtitle}</p>
                </div>

                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
                    <span className="font-mono-num">{stat.total} thẻ</span>
                    <span className="font-mono-num">
                      {stat.known}/{stat.total} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
                    <div
                      className={`h-full rounded-full ${
                        lessonTheme ? lessonTheme.bgSolid : 'bg-[var(--accent-primary)]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bước 2: Bộ lọc tùy chọn */}
      <Card className="p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.85} aria-hidden="true" />
            <h2 className="font-editorial text-lg font-bold text-[var(--text-primary)]">
              2. Lọc thêm (tùy chọn)
            </h2>
          </div>
          <span className="font-mono-num text-sm font-bold text-[var(--accent-text)]">
            Bộ thẻ hiện có: {finalDeckItems.length} thẻ
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Select
            aria-label="Lọc theo loại từ"
            value={posFilter}
            onChange={(e) => {
              setPosFilter(e.target.value);
              syncSearchParams({ pos: e.target.value });
            }}
          >
            <option value="all">Loại từ: Tất cả</option>
            {availablePos.map((p) => (
              <option key={p} value={p}>
                {getPosLabelVi(p)}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Lọc theo nhóm"
            value={groupFilter}
            onChange={(e) => {
              setGroupFilter(e.target.value);
              syncSearchParams({ group: e.target.value });
            }}
          >
            <option value="all">Nhóm: Tất cả</option>
            {availableGroups.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Lọc theo loại thẻ"
            value={typeFilter}
            onChange={(e) => {
              const val = e.target.value as 'all' | VocabType;
              setTypeFilter(val);
              syncSearchParams({ type: val });
            }}
          >
            <option value="all">Loại thẻ: Tất cả</option>
            <option value="word">Từ đơn (word)</option>
            <option value="phrase">Cụm từ / Collocation (phrase)</option>
            <option value="pronounForm">Dạng đại từ (pronounForm)</option>
          </Select>
        </div>
      </Card>

      {/* Bước 3: Chọn chế độ học */}
      <section className="space-y-3">
        <h2 className="font-editorial text-xl font-bold text-[var(--text-primary)]">
          3. Chọn chế độ học
        </h2>

        {!canStartAny && (
          <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] dark:border-[#B45309] dark:bg-[#451A03]/50 p-4 text-sm text-[#92400E] dark:text-[#FDE68A]">
            Bộ lọc hiện tại không có thẻ nào. Hãy chọn bộ thẻ khác hoặc xóa bớt bộ lọc ở trên.
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to={canStartAny ? `/study/flashcards?${queryString}` : '#'}
            aria-disabled={!canStartAny}
            className={`rounded-xl border p-5 transition-colors flex flex-col justify-between ${
              canStartAny
                ? 'border-[#BFDBFE] dark:border-[#1D4ED8] bg-[var(--bg-surface)] hover:bg-[#EFF6FF]/45 dark:hover:bg-[#172554]/30'
                : 'border-[var(--border-default)] bg-[var(--bg-surface-muted)] opacity-50 pointer-events-none'
            }`}
          >
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1E40AF] dark:bg-[#172554] dark:text-[#BFDBFE] mb-3">
                <FlipHorizontal className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
              </span>
              <h3 className="text-base font-bold text-[var(--text-primary)]">Lật thẻ (Flashcard)</h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Lật thẻ 3D Anh ↔ Việt, tự phát âm, đánh dấu Đã biết / Chưa biết, phím tắt &amp; vuốt.
              </p>
            </div>
            <span className="mt-4 text-sm font-bold text-[#1E40AF] dark:text-[#93C5FD]">
              Bắt đầu ({finalDeckItems.length} thẻ) →
            </span>
          </Link>

          <Link
            to={canStartAny ? `/study/learn?${queryString}` : '#'}
            aria-disabled={!canStartAny}
            className={`rounded-xl border p-5 transition-colors flex flex-col justify-between ${
              canStartAny
                ? 'border-[#A7F3D0] dark:border-[#047857] bg-[var(--bg-surface)] hover:bg-[#ECFDF5]/45 dark:hover:bg-[#022C22]/30'
                : 'border-[var(--border-default)] bg-[var(--bg-surface-muted)] opacity-50 pointer-events-none'
            }`}
          >
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#065F46] dark:bg-[#022C22] dark:text-[#A7F3D0] mb-3">
                <Brain className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
              </span>
              <h3 className="text-base font-bold text-[var(--text-primary)]">Học (Leitner 5 hộp)</h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Lặp lại ngắt quãng: ưu tiên thẻ đến hạn trước rồi tới thẻ mới. Lên hộp 4 = đã thuộc.
              </p>
            </div>
            <span className="mt-4 text-sm font-bold text-[#065F46] dark:text-[#A7F3D0]">
              Vào học ngay →
            </span>
          </Link>

          <Link
            to={canStartQuiz ? `/study/quiz?${queryString}` : '#'}
            aria-disabled={!canStartQuiz}
            className={`rounded-xl border p-5 transition-colors flex flex-col justify-between ${
              canStartQuiz
                ? 'border-[#DDD6FE] dark:border-[#6D28D9] bg-[var(--bg-surface)] hover:bg-[#F5F3FF]/45 dark:hover:bg-[#2E1065]/30'
                : 'border-[var(--border-default)] bg-[var(--bg-surface-muted)] opacity-50 pointer-events-none'
            }`}
          >
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#F5F3FF] text-[#5B21B6] dark:bg-[#2E1065] dark:text-[#DDD6FE] mb-3">
                <HelpCircle className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
              </span>
              <h3 className="text-base font-bold text-[var(--text-primary)]">Trắc nghiệm từ vựng</h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                4 đáp án A/B/C/D cùng loại từ (hoặc cùng vai trò đại từ), hỗ trợ cả Anh → Việt và Việt → Anh.
              </p>
            </div>
            <span className="mt-4 text-sm font-bold text-[#5B21B6] dark:text-[#DDD6FE]">
              Làm trắc nghiệm →
            </span>
          </Link>

          <Link
            to={canStartMatch ? `/study/match?${queryString}` : '#'}
            aria-disabled={!canStartMatch}
            className={`rounded-xl border p-5 transition-colors flex flex-col justify-between ${
              canStartMatch
                ? 'border-[#FDE68A] dark:border-[#B45309] bg-[var(--bg-surface)] hover:bg-[#FFFBEB]/45 dark:hover:bg-[#451A03]/30'
                : 'border-[var(--border-default)] bg-[var(--bg-surface-muted)] opacity-50 pointer-events-none'
            }`}
          >
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#FFFBEB] text-[#92400E] dark:bg-[#451A03] dark:text-[#FDE68A] mb-3">
                <Grid2x2 className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
              </span>
              <h3 className="text-base font-bold text-[var(--text-primary)]">Ghép cặp (Match)</h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Ghép lưới 6 cặp từ – nghĩa nhanh tay, bấm giờ và lưu kỷ lục thời gian tốt nhất.
              </p>
            </div>
            <span className="mt-4 text-sm font-bold text-[#92400E] dark:text-[#FDE68A]">
              Chơi ghép cặp →
            </span>
          </Link>
        </div>
      </section>
    </main>
  );
}
