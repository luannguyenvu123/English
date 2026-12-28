import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Shuffle,
  Star,
} from 'lucide-react';
import { resolveDeck } from '../data';
import {
  notifyProgressUpdated,
  PROGRESS_UPDATED_EVENT,
  storageService,
} from '../services/storage';
import { advanceLeitner, isKnownBySrsBox } from '../utils/leitner';
import type { VocabCard } from '../types';
import { IpaText } from '../components/IpaText';
import { PosBadge } from '../components/PosBadge';
import { SpeakButton } from '../components/SpeakButton';
import { StudyFallback } from '../components/StudyFallback';
import { StudySummary } from '../components/StudySummary';
import { StudyTopBar } from '../components/StudyTopBar';

type Direction = 'en-vi' | 'vi-en';

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function StudyFlashcardsPage() {
  const { deckId } = useParams();
  const deck = useMemo(() => resolveDeck(deckId, storageService.getProgress()), [deckId]);

  const [cards, setCards] = useState<VocabCard[]>(() => deck?.cards ?? []);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [direction, setDirection] = useState<Direction>('en-vi');
  const [rated, setRated] = useState<Record<string, boolean>>({});
  const [finished, setFinished] = useState(false);
  const [starredIds, setStarredIds] = useState<string[]>(
    () => storageService.getProgress().starredVocabIds
  );
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setCards(deck?.cards ?? []);
    setCurrentIndex(0);
    setIsFlipped(false);
    setDirection('en-vi');
    setRated({});
    setFinished(false);
    setStarredIds(storageService.getProgress().starredVocabIds);
  }, [deck]);

  useEffect(() => {
    if (!deck) return;
    storageService.setLastDeck(deck.id);
  }, [deck]);

  useEffect(() => {
    const sync = () => setStarredIds(storageService.getProgress().starredVocabIds);
    window.addEventListener(PROGRESS_UPDATED_EVENT, sync);
    return () => window.removeEventListener(PROGRESS_UPDATED_EVENT, sync);
  }, []);

  const currentCard = cards[currentIndex];

  const goPrev = useCallback(() => {
    setIsFlipped(false);
    setCurrentIndex((index) => Math.max(0, index - 1));
  }, []);

  const goNext = useCallback(() => {
    setIsFlipped(false);
    setCurrentIndex((index) => Math.min(cards.length - 1, index + 1));
  }, [cards.length]);

  const flip = useCallback(() => {
    setIsFlipped((value) => !value);
  }, []);

  const rateCurrent = useCallback(
    (known: boolean) => {
      if (!currentCard || finished || !isFlipped) return;

      const latest = storageService.getProgress();
      const nextSrs = advanceLeitner(latest.vocabSrs[currentCard.id], known);
      storageService.saveVocabSrsResult(currentCard.id, nextSrs, isKnownBySrsBox(nextSrs));
      notifyProgressUpdated();

      setRated((prev) => ({ ...prev, [currentCard.id]: known }));

      if (currentIndex + 1 >= cards.length) {
        storageService.recordSessionCompleted();
        notifyProgressUpdated();
        setFinished(true);
      } else {
        setIsFlipped(false);
        setCurrentIndex((index) => index + 1);
      }
    },
    [cards.length, currentCard, currentIndex, finished, isFlipped]
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (finished || !currentCard) return;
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

      if (event.key === ' ' || event.code === 'Space' || event.key === 'Enter') {
        if (target?.closest('button, a')) return;
        event.preventDefault();
        flip();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
      } else if (event.key === '1') {
        event.preventDefault();
        rateCurrent(false);
      } else if (event.key === '2') {
        event.preventDefault();
        rateCurrent(true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentCard, finished, flip, goNext, goPrev, rateCurrent]);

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
        description="Chưa có từ nào để lật thẻ. Hãy chọn bộ thẻ khác hoặc quay lại sau khi có từ đến hạn."
        secondaryLabel="Xem thư viện"
        secondaryTo="/library"
      />
    );
  }

  if (finished) {
    const wrongCards = cards.filter((card) => rated[card.id] !== true);
    const correctCount = cards.length - wrongCards.length;

    const retryWrong = () => {
      if (wrongCards.length === 0) return;
      setCards(wrongCards);
      setRated({});
      setCurrentIndex(0);
      setIsFlipped(false);
      setFinished(false);
    };

    const retryAll = () => {
      setCards(deck.cards);
      setRated({});
      setCurrentIndex(0);
      setIsFlipped(false);
      setFinished(false);
    };

    return (
      <div className="study-shell">
        <StudyTopBar
          deck={deck}
          modeLabel="Thẻ ghi nhớ"
          progressPct={100}
          progressLabel={`${cards.length}/${cards.length}`}
        />
        <main className="study-main">
          <StudySummary
            modeTitle="Thẻ ghi nhớ"
            deckId={deck.id}
            deckTitle={deck.title}
            correctCount={correctCount}
            totalCount={cards.length}
            wrongCards={wrongCards}
            onRetryAll={retryAll}
            onRetryWrong={wrongCards.length > 0 ? retryWrong : undefined}
            retryWrongLabel={`Ôn lại ${wrongCards.length} từ chưa nhớ`}
          />
        </main>
      </div>
    );
  }

  if (!currentCard) {
    return (
      <StudyFallback
        deckId={deck.id}
        title="Không còn thẻ nào để hiển thị"
        description="Hãy quay lại bộ thẻ để bắt đầu lại phiên học."
      />
    );
  }

  const isStarred = starredIds.includes(currentCard.id);
  const progressPct = ((currentIndex + 1) / cards.length) * 100;
  const progressLabel = `${currentIndex + 1}/${cards.length}`;

  const handleToggleStar = (event: React.MouseEvent) => {
    event.stopPropagation();
    storageService.toggleStarredVocab(currentCard.id);
    setStarredIds(storageService.getProgress().starredVocabIds);
    notifyProgressUpdated();
  };

  const handleShuffle = () => {
    setCards((prev) => shuffleArray(prev));
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const handleToggleDirection = () => {
    setDirection((prev) => (prev === 'en-vi' ? 'vi-en' : 'en-vi'));
    setIsFlipped(false);
  };

  const starButton = (
    <button
      type="button"
      className={`icon-btn ${isStarred ? 'is-starred' : ''}`}
      aria-label={isStarred ? 'Bỏ gắn sao từ này' : 'Gắn sao từ này'}
      aria-pressed={isStarred}
      title={isStarred ? 'Bỏ gắn sao' : 'Gắn sao'}
      onClick={handleToggleStar}
    >
      <Star
        className={`h-[19px] w-[19px] ${isStarred ? 'fill-current' : ''}`}
        strokeWidth={2}
        aria-hidden="true"
      />
    </button>
  );

  const englishFace = (
    <>
      <div className="flashcard-face-top">
        <div className="flex items-center gap-2">
          <span className="flashcard-face-label">Tiếng Anh</span>
          <PosBadge pos={currentCard.pos} />
        </div>
        {starButton}
      </div>
      <div className="flashcard-body">
        <p className="flashcard-term">{currentCard.term}</p>
        <IpaText ipa={currentCard.ipa} className="ipa-lg" />
        {currentCard.collocation && (
          <p className="text-[15px] font-medium text-[var(--text-2)]">
            Thường đi với: <strong className="text-[var(--text)]">{currentCard.collocation}</strong>
          </p>
        )}
        <SpeakButton text={currentCard.term} size="lg" className="mt-1" />
      </div>
      <p className="flashcard-hint">Nhấn Space hoặc chạm để lật thẻ</p>
    </>
  );

  const vietnameseFace = (
    <>
      <div className="flashcard-face-top">
        <div className="flex items-center gap-2">
          <span className="flashcard-face-label">Nghĩa tiếng Việt</span>
          <PosBadge pos={currentCard.pos} />
        </div>
        {starButton}
      </div>
      <div className="flashcard-body">
        <p className="flashcard-meaning">{currentCard.meaning}</p>
        <div className="flashcard-extra">
          {currentCard.aliases.length > 0 && (
            <span className="badge badge-neutral">Còn gọi: {currentCard.aliases.join(', ')}</span>
          )}
          {currentCard.collocation && (
            <span className="badge badge-neutral">Thường đi với: {currentCard.collocation}</span>
          )}
        </div>
        <SpeakButton text={currentCard.term} size="md" className="mt-1" />
      </div>
      <p className="flashcard-hint">Chạm để lật lại mặt trước</p>
    </>
  );

  const frontFace = direction === 'en-vi' ? englishFace : vietnameseFace;
  const backFace = direction === 'en-vi' ? vietnameseFace : englishFace;

  return (
    <div className="study-shell">
      <StudyTopBar
        deck={deck}
        modeLabel="Thẻ ghi nhớ"
        progressPct={progressPct}
        progressLabel={progressLabel}
        actions={
          <>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleToggleDirection}
              title="Đổi chiều thẻ"
            >
              <ArrowLeftRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              <span className="hidden md:inline">
                {direction === 'en-vi' ? 'Anh → Việt' : 'Việt → Anh'}
              </span>
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleShuffle}
              title="Trộn thẻ"
              aria-label="Trộn thẻ"
            >
              <Shuffle className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              <span className="hidden md:inline">Trộn thẻ</span>
            </button>
          </>
        }
      />

      <main className="study-main">
        <div className="flashcard-stage">
          <div
            className="flashcard-perspective"
            onTouchStart={(event) => {
              const touch = event.touches[0];
              const edge = 28;
              if (touch.clientX < edge || touch.clientX > window.innerWidth - edge) {
                touchStart.current = null;
                return;
              }
              touchStart.current = { x: touch.clientX, y: touch.clientY };
            }}
            onTouchEnd={(event) => {
              if (!touchStart.current) return;
              const touch = event.changedTouches[0];
              const dx = touch.clientX - touchStart.current.x;
              const dy = touch.clientY - touchStart.current.y;
              touchStart.current = null;
              if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.5) {
                if (dx > 0) goPrev();
                else goNext();
              }
            }}
          >
            <div
              onClick={flip}
              className={`flashcard ${isFlipped ? 'is-flipped' : ''}`}
            >
              <div className="flashcard-face" inert={isFlipped}>
                {frontFace}
              </div>
              <div className="flashcard-face is-back" inert={!isFlipped}>
                {backFace}
              </div>
            </div>
          </div>

          {!isFlipped ? (
            <button
              type="button"
              className="btn btn-primary btn-lg btn-block mt-5"
              style={{ maxWidth: 720, marginInline: 'auto' }}
              onClick={flip}
            >
              <RotateCw className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              Lật thẻ
              <span className="kbd ml-1 hidden sm:inline-flex">Space</span>
            </button>
          ) : (
            <div className="rate-row">
              <button type="button" className="rate-btn is-again" onClick={() => rateCurrent(false)}>
                <span>Chưa nhớ</span>
                <small>Về hộp 1 · phím 1</small>
              </button>
              <button type="button" className="rate-btn is-good" onClick={() => rateCurrent(true)}>
                <span>Đã nhớ</span>
                <small>Lên hộp tiếp theo · phím 2</small>
              </button>
            </div>
          )}

          <div className="flashcard-nav">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={goPrev}
              disabled={currentIndex === 0}
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              Thẻ trước
            </button>
            <span className="hidden items-center gap-2 text-[12px] text-[var(--text-3)] md:flex">
              <span className="kbd">←</span>
              <span className="kbd">→</span>
              chuyển thẻ
            </span>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={goNext}
              disabled={currentIndex >= cards.length - 1}
            >
              Thẻ tiếp
              <ChevronRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
