import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowLeftRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Layers,
  RotateCcw,
  Shuffle,
  Star,
  Volume2,
  X,
} from 'lucide-react';
import { vocabList } from '../data';
import { storageService } from '../services/storage';
import { speakEnglish } from '../utils/speech';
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
import type { VocabItem } from '../types';

type StudyDirection = 'en-vi' | 'vi-en';

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function StudyFlashcardsPage() {
  const [searchParams] = useSearchParams();
  const filters = useMemo(() => parseDeckFiltersFromSearch(searchParams), [searchParams]);

  const initialItems = useMemo(() => {
    const prog = storageService.getProgress();
    return filterVocabDeck(vocabList, prog, filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.deck, filters.pos, filters.group, filters.type]);

  const [cards, setCards] = useState<VocabItem[]>(initialItems);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [direction, setDirection] = useState<StudyDirection>('en-vi');
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [autoSpeakBlockedHint, setAutoSpeakBlockedHint] = useState(false);

  const [knownIds, setKnownIds] = useState<string[]>(() => storageService.getProgress().knownVocabIds);
  const [starredIds, setStarredIds] = useState<string[]>(
    () => storageService.getProgress().starredVocabIds
  );

  // Lưu tọa độ đầu ngón tay để phân biệt vuốt thẻ và vuốt cạnh quay lại của iOS Safari
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setCards(initialItems);
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [initialItems]);

  const currentCard = cards[currentIndex];
  const backToStudyUrl = `/study?${buildStudySearchString(filters)}`;

  const triggerSpeakSafe = useCallback((term: string) => {
    speakEnglish(term, {
      onStart: () => setAutoSpeakBlockedHint(false),
      onBlocked: () => setAutoSpeakBlockedHint(true),
    });
  }, []);

  useEffect(() => {
    if (!autoSpeak || !currentCard) {
      setAutoSpeakBlockedHint(false);
      return;
    }
    const isEnglishVisible =
      (direction === 'en-vi' && !isFlipped) || (direction === 'vi-en' && isFlipped);
    if (isEnglishVisible) {
      triggerSpeakSafe(currentCard.term);
    }
  }, [autoSpeak, currentCard, direction, isFlipped, triggerSpeakSafe]);

  const goPrev = useCallback(() => {
    setIsFlipped(false);
    setCurrentIndex((idx) => (idx > 0 ? idx - 1 : idx));
  }, []);

  const goNext = useCallback(() => {
    setIsFlipped(false);
    setCurrentIndex((idx) => (idx < cards.length - 1 ? idx + 1 : idx));
  }, [cards.length]);

  const markCurrentKnown = useCallback(
    (known: boolean) => {
      if (!currentCard) return;
      const next = storageService.setKnownVocab(currentCard.id, known);
      setKnownIds(next.knownVocabIds);
      window.dispatchEvent(new Event('app-progress-updated'));
      if (currentIndex < cards.length - 1) {
        setIsFlipped(false);
        setCurrentIndex((idx) => idx + 1);
      }
    },
    [currentCard, currentIndex, cards.length]
  );

  const toggleStar = () => {
    if (!currentCard) return;
    const next = storageService.toggleStarredVocab(currentCard.id);
    setStarredIds(next.starredVocabIds);
    window.dispatchEvent(new Event('app-progress-updated'));
  };

  const handleShuffle = () => {
    setCards((prev) => shuffleArray(prev));
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'SELECT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === '1') {
        e.preventDefault();
        markCurrentKnown(false);
      } else if (e.key === '2') {
        e.preventDefault();
        markCurrentKnown(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goPrev, goNext, markCurrentKnown]);

  if (cards.length === 0 || !currentCard) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10">
        <EmptyState
          icon={<Layers className="h-6 w-6" strokeWidth={1.85} aria-hidden="true" />}
          title="Không có thẻ nào trong bộ này"
          description="Thử bỏ bớt bộ lọc hoặc chọn bộ thẻ khác để bắt đầu học."
          action={
            <Link
              to={backToStudyUrl}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-bold text-white"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
              <span>Quay lại chọn bộ thẻ</span>
            </Link>
          }
        />
      </main>
    );
  }

  const isKnown = knownIds.includes(currentCard.id);
  const isStarred = starredIds.includes(currentCard.id);
  const pronounRole = getPronounRoleInfo(currentCard);
  const cleanNote = getCleanVocabNote(currentCard);
  const progressPct = Math.round(((currentIndex + 1) / cards.length) * 100);
  const knownInDeck = cards.filter((c) => knownIds.includes(c.id)).length;

  const englishFace = (
    <div className="flex h-full flex-col justify-between">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-default)]">
        <div className="flex flex-wrap items-center gap-2">
          <VocabPosBadge pos={currentCard.pos} />
          {pronounRole.displayLabel && (
            <span className="rounded-md border border-[#DDD6FE] bg-[#F5F3FF] text-[#5B21B6] dark:border-[#6D28D9] dark:bg-[#2E1065] dark:text-[#DDD6FE] px-2.5 py-0.5 text-xs font-bold">
              {pronounRole.displayLabel}
            </span>
          )}
        </div>
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Tiếng Anh
        </span>
      </div>

      <div className="my-auto py-4 sm:py-6 text-center space-y-3">
        <p className="font-editorial text-3xl sm:text-5xl font-bold text-[var(--text-primary)] tracking-tight break-words">
          {currentCard.term}
        </p>
        {currentCard.collocation && (
          <p className="text-base sm:text-lg font-medium text-[var(--text-secondary)]">
            ({currentCard.collocation})
          </p>
        )}
        {currentCard.aliases.length > 0 && (
          <p className="text-sm text-[var(--text-muted)]">
            Dạng khác: <strong className="text-[var(--text-primary)]">{currentCard.aliases.join(', ')}</strong>
          </p>
        )}
        <div className="pt-1 flex justify-center">
          <SpeakButton text={currentCard.term} size="md" />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)] pt-3 border-t border-[var(--border-default)]">
        <span>Chạm thẻ hoặc Space để lật</span>
        <div className="flex flex-wrap gap-1">
          {currentCard.lessonIds.map((lid) => (
            <LessonBadge key={lid} lessonId={lid} />
          ))}
        </div>
      </div>
    </div>
  );

  const vietnameseFace = (
    <div className="flex h-full flex-col justify-between">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-default)]">
        <div className="flex flex-wrap items-center gap-2">
          <VocabPosBadge pos={currentCard.pos} />
          {pronounRole.displayLabel && (
            <span className="rounded-md border border-[#DDD6FE] bg-[#F5F3FF] text-[#5B21B6] dark:border-[#6D28D9] dark:bg-[#2E1065] dark:text-[#DDD6FE] px-2.5 py-0.5 text-xs font-bold">
              {pronounRole.displayLabel}
            </span>
          )}
        </div>
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Nghĩa tiếng Việt
        </span>
      </div>

      <div className="my-auto py-4 sm:py-5 text-center space-y-3.5">
        <p className="text-xl sm:text-3xl font-bold text-[var(--text-primary)] leading-snug break-words">
          {currentCard.meaningVi}
        </p>

        {currentCard.collocation && (
          <p className="text-sm sm:text-base text-[var(--text-secondary)]">
            Đi kèm: <strong className="text-[var(--text-primary)]">{currentCard.term} ({currentCard.collocation})</strong>
          </p>
        )}

        {(currentCard.uncountable || currentCard.isPerson || currentCard.pluralForm || cleanNote) && (
          <div className="flex flex-wrap justify-center gap-2">
            {currentCard.uncountable && <Badge variant="warning">Không đếm được</Badge>}
            {currentCard.isPerson && <Badge variant="accent">Chỉ người</Badge>}
            {currentCard.pluralForm && (
              <Badge variant="neutral">Số nhiều: {currentCard.pluralForm}</Badge>
            )}
            {cleanNote && <Badge variant="neutral">{cleanNote}</Badge>}
          </div>
        )}

        {currentCard.related.length > 0 && (
          <div className="mx-auto max-w-md rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface-muted)] p-3 text-xs sm:text-sm text-[var(--text-secondary)]">
            <span className="font-bold text-[var(--text-primary)] block mb-0.5">
              Dạng từ liên quan:
            </span>
            <span>
              {currentCard.related
                .map((r) => `${r.term}${r.pos ? ` (${r.pos})` : ''}${r.meaningVi ? `: ${r.meaningVi}` : ''}`)
                .join(' • ')}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-[var(--text-muted)] pt-3 border-t border-[var(--border-default)]">
        <span className="truncate">{currentCard.group}</span>
        <span className="shrink-0">Chạm để lật lại</span>
      </div>
    </div>
  );

  const frontFace = direction === 'en-vi' ? englishFace : vietnameseFace;
  const backFace = direction === 'en-vi' ? vietnameseFace : englishFace;

  return (
    <main className="mx-auto max-w-4xl px-4 py-4 sm:py-6 sm:px-6 space-y-4 sm:space-y-5">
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
              Flashcard: {DECK_LABELS[filters.deck]}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setDirection((d) => (d === 'en-vi' ? 'vi-en' : 'en-vi'));
                setIsFlipped(false);
              }}
            >
              <ArrowLeftRight className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
              <span>{direction === 'en-vi' ? 'Anh → Việt' : 'Việt → Anh'}</span>
            </Button>

            <Button
              size="sm"
              variant={autoSpeak ? 'primary' : 'outline'}
              aria-pressed={autoSpeak}
              onClick={() => {
                const next = !autoSpeak;
                setAutoSpeak(next);
                if (next && currentCard) {
                  // Kích hoạt đọc ngay trong sự kiện chạm của người dùng để iOS Safari mở khóa audio
                  triggerSpeakSafe(currentCard.term);
                }
              }}
            >
              <Volume2 className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
              <span>Tự đọc: {autoSpeak ? 'Bật' : 'Tắt'}</span>
            </Button>

            <Button size="sm" variant="outline" onClick={handleShuffle}>
              <Shuffle className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
              <span>Trộn thẻ</span>
            </Button>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)]">
            <span className="font-mono-num">
              Thẻ {currentIndex + 1} / {cards.length}
            </span>
            <span className="font-mono-num">
              Đã thuộc trong bộ: {knownInDeck}/{cards.length}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
            <div
              className="h-full rounded-full bg-[var(--accent-primary)] transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {autoSpeak && autoSpeakBlockedHint && (
          <p
            role="status"
            className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-xs text-[#92400E] dark:border-[#B45309] dark:bg-[#451A03]/50 dark:text-[#FDE68A]"
          >
            Trình duyệt di động có thể chặn phát âm tự động. Hãy bấm nút <strong>Nghe</strong> trên thẻ để phát trực tiếp.
          </p>
        )}
      </Card>

      {/* Thẻ lật 3D: giữ pan-y để cuộn dọc mượt, tránh bắt vuốt sát 28px mép màn hình Safari */}
      <div
        className="perspective-1000"
        style={{ touchAction: 'pan-y' }}
        onTouchStart={(e) => {
          const t = e.touches[0];
          const edgeMargin = 28;
          if (t.clientX < edgeMargin || t.clientX > window.innerWidth - edgeMargin) {
            touchStart.current = null;
            return;
          }
          touchStart.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={(e) => {
          if (!touchStart.current) return;
          const t = e.changedTouches[0];
          const dx = t.clientX - touchStart.current.x;
          const dy = t.clientY - touchStart.current.y;
          touchStart.current = null;
          // Chỉ tính là vuốt ngang khi biên độ ngang vượt trội biên độ dọc
          if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            if (dx > 0) goPrev();
            else goNext();
          }
        }}
      >
        <div
          role="button"
          tabIndex={0}
          aria-label={
            isFlipped
              ? 'Thẻ đang ở mặt sau, bấm để lật lại mặt trước'
              : 'Thẻ đang ở mặt trước, bấm để lật xem đáp án'
          }
          onClick={() => setIsFlipped((f) => !f)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              setIsFlipped((f) => !f);
            }
          }}
          className={`relative min-h-[290px] sm:min-h-[390px] w-full cursor-pointer transform-style-3d ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
        >
          <div className="backface-hidden rotate-y-0-front absolute inset-0 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:p-8 shadow-[var(--shadow-flashcard)]">
            {frontFace}
          </div>

          <div className="backface-hidden rotate-y-180 absolute inset-0 rounded-2xl border-2 border-[var(--accent-primary)]/40 bg-[var(--bg-surface)] p-5 sm:p-8 shadow-[var(--shadow-flashcard)]">
            {backFace}
          </div>
        </div>
      </div>

      {/* Thanh hành động vùng ngón cái, tránh Home Indicator */}
      <Card className="p-4 safe-sticky-bottom sm:pb-4 space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={() => markCurrentKnown(false)}
            className={`inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 text-sm font-bold transition-colors cursor-pointer ${
              !isKnown
                ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B] dark:border-[#EF4444] dark:bg-[#450A0A] dark:text-[#FECACA]'
                : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]'
            }`}
          >
            <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            <span>Chưa biết (1)</span>
          </button>

          <button
            type="button"
            onClick={() => markCurrentKnown(true)}
            className={`inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 text-sm font-bold transition-colors cursor-pointer ${
              isKnown
                ? 'border-[#047857] bg-[#047857] text-white dark:bg-[#059669] dark:border-[#059669]'
                : 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46] dark:border-[#047857] dark:bg-[#052E16] dark:text-[#A7F3D0] hover:opacity-90'
            }`}
          >
            <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            <span>Đã biết (2)</span>
          </button>

          <button
            type="button"
            onClick={toggleStar}
            aria-pressed={isStarred}
            className={`inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 text-sm font-bold transition-colors cursor-pointer ${
              isStarred
                ? 'border-[#D97706] bg-[#FFFBEB] text-[#92400E] dark:border-[#F59E0B] dark:bg-[#451A03] dark:text-[#FDE68A]'
                : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]'
            }`}
          >
            <Star
              className={`h-4 w-4 ${isStarred ? 'fill-current' : ''}`}
              strokeWidth={1.85}
              aria-hidden="true"
            />
            <span>{isStarred ? 'Đã gắn sao' : 'Gắn sao'}</span>
          </button>

          <Button variant="outline" size="md" onClick={() => setIsFlipped((f) => !f)}>
            <RotateCcw className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
            <span>Lật thẻ (Space)</span>
          </Button>
        </div>

        <div className="flex items-center justify-between gap-3 pt-2 border-t border-[var(--border-default)]">
          <Button variant="outline" size="md" disabled={currentIndex === 0} onClick={goPrev}>
            <ChevronLeft className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
            <span>Thẻ trước</span>
          </Button>

          <span className="hidden sm:inline text-xs text-[var(--text-muted)]">
            Phím tắt: Space lật • ← → chuyển thẻ • 1 chưa biết • 2 đã biết
          </span>
          <span className="sm:hidden text-xs text-[var(--text-muted)] text-center">
            Vuốt giữa thẻ để chuyển
          </span>

          <Button
            variant="secondary"
            size="md"
            disabled={currentIndex >= cards.length - 1}
            onClick={goNext}
          >
            <span>Thẻ tiếp</span>
            <ChevronRight className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
          </Button>
        </div>
      </Card>
    </main>
  );
}
