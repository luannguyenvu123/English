import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Clock, RotateCcw, Trophy } from 'lucide-react';
import { resolveDeck } from '../data';
import { notifyProgressUpdated, storageService } from '../services/storage';
import { advanceLeitner, isKnownBySrsBox } from '../utils/leitner';
import { shuffleWithRng } from '../utils/vocabQuizGenerator';
import { formatDurationMs } from '../utils/date';
import type { VocabCard } from '../types';
import { IpaText } from '../components/IpaText';
import { PosBadge } from '../components/PosBadge';
import { StudyFallback } from '../components/StudyFallback';
import { StudySummary } from '../components/StudySummary';
import { StudyTopBar } from '../components/StudyTopBar';

const PAIRS_PER_ROUND = 6;

interface MatchTile {
  uid: string;
  vocabId: string;
  kind: 'term' | 'meaning';
  text: string;
  pos?: string;
  ipa?: string;
}

function pickPairs(pool: VocabCard[], count = PAIRS_PER_ROUND): VocabCard[] {
  const shuffled = shuffleWithRng(pool);
  const chosen: VocabCard[] = [];
  const seenTerms = new Set<string>();
  const seenMeanings = new Set<string>();

  for (const card of shuffled) {
    if (chosen.length >= count) break;
    const termKey = card.term.trim().toLowerCase();
    const meaningKey = card.meaning.trim().toLowerCase();
    if (seenTerms.has(termKey) || seenMeanings.has(meaningKey)) continue;
    seenTerms.add(termKey);
    seenMeanings.add(meaningKey);
    chosen.push(card);
  }

  return chosen;
}

function buildTiles(pairs: VocabCard[]): MatchTile[] {
  const termTiles: MatchTile[] = pairs.map((card) => ({
    uid: `term-${card.id}`,
    vocabId: card.id,
    kind: 'term',
    text: card.term,
    pos: card.pos,
    ipa: card.ipa,
  }));
  const meaningTiles: MatchTile[] = pairs.map((card) => ({
    uid: `meaning-${card.id}`,
    vocabId: card.id,
    kind: 'meaning',
    text: card.meaning,
  }));
  return shuffleWithRng([...termTiles, ...meaningTiles]);
}

export function StudyMatchPage() {
  const { deckId } = useParams();
  const deck = useMemo(() => resolveDeck(deckId, storageService.getProgress()), [deckId]);

  const initialPairs = useMemo(() => (deck ? pickPairs(deck.cards) : []), [deck]);

  const [roundPairs, setRoundPairs] = useState<VocabCard[]>(() => initialPairs);
  const [tiles, setTiles] = useState<MatchTile[]>(() => buildTiles(initialPairs));
  const [selectedTile, setSelectedTile] = useState<MatchTile | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [mismatchUids, setMismatchUids] = useState<[string, string] | null>(null);
  const [wrongCards, setWrongCards] = useState<VocabCard[]>([]);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [elapsedMs, setElapsedMs] = useState(0);
  const [finished, setFinished] = useState(false);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [bestTimeMs, setBestTimeMs] = useState<number | undefined>(() => {
    const id = deck?.id;
    return id ? storageService.getProgress().matchBestTimesMs[id] : undefined;
  });
  const mismatchTimer = useRef<number | null>(null);

  const deckKey = deck?.id ?? 'unknown';

  const startRound = useCallback((pool: VocabCard[]) => {
    if (mismatchTimer.current) window.clearTimeout(mismatchTimer.current);
    const pairs = pickPairs(pool);
    setRoundPairs(pairs);
    setTiles(buildTiles(pairs));
    setSelectedTile(null);
    setMatchedIds([]);
    setMismatchUids(null);
    setWrongCards([]);
    setStartedAt(Date.now());
    setElapsedMs(0);
    setFinished(false);
    setIsNewRecord(false);
    setBestTimeMs(storageService.getProgress().matchBestTimesMs[deckKey]);
  }, [deckKey]);

  useEffect(() => {
    if (!deck) return;
    startRound(initialPairs);
    storageService.setLastDeck(deck.id);
  }, [deck, initialPairs, startRound]);

  useEffect(
    () => () => {
      if (mismatchTimer.current) window.clearTimeout(mismatchTimer.current);
    },
    []
  );

  useEffect(() => {
    if (finished || roundPairs.length < 2) return;
    const interval = window.setInterval(() => {
      setElapsedMs(Date.now() - startedAt);
    }, 100);
    return () => window.clearInterval(interval);
  }, [finished, roundPairs.length, startedAt]);

  const recordResult = (vocabId: string, isCorrect: boolean) => {
    const latest = storageService.getProgress();
    const nextSrs = advanceLeitner(latest.vocabSrs[vocabId], isCorrect);
    storageService.saveVocabSrsResult(vocabId, nextSrs, isKnownBySrsBox(nextSrs));
    notifyProgressUpdated();
  };

  const handleTileClick = (tile: MatchTile) => {
    if (finished || mismatchUids || matchedIds.includes(tile.vocabId)) return;

    if (!selectedTile) {
      setSelectedTile(tile);
      return;
    }

    if (selectedTile.uid === tile.uid) {
      setSelectedTile(null);
      return;
    }

    if (selectedTile.kind === tile.kind) {
      setSelectedTile(tile);
      return;
    }

    if (selectedTile.vocabId === tile.vocabId) {
      const nextMatched = [...matchedIds, tile.vocabId];
      setMatchedIds(nextMatched);
      setSelectedTile(null);
      recordResult(tile.vocabId, true);

      if (nextMatched.length === roundPairs.length) {
        const duration = Date.now() - startedAt;
        setElapsedMs(duration);
        setFinished(true);
        const record = storageService.recordMatchBestTime(deckKey, duration);
        setIsNewRecord(record.isNewRecord);
        setBestTimeMs(record.progress.matchBestTimesMs[deckKey]);
        storageService.recordSessionCompleted();
        notifyProgressUpdated();
      }
      return;
    }

    const termVocabId = selectedTile.kind === 'term' ? selectedTile.vocabId : tile.vocabId;
    const wrongCard = roundPairs.find((card) => card.id === termVocabId);
    if (wrongCard) {
      setWrongCards((prev) => (prev.some((card) => card.id === wrongCard.id) ? prev : [...prev, wrongCard]));
    }
    recordResult(termVocabId, false);
    setMismatchUids([selectedTile.uid, tile.uid]);
    setSelectedTile(null);

    mismatchTimer.current = window.setTimeout(() => {
      setMismatchUids(null);
    }, 520);
  };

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

  if (roundPairs.length < 2) {
    return (
      <StudyFallback
        deckId={deck.id}
        title="Cần ít nhất 2 từ khác nghĩa để ghép cặp"
        description="Bộ thẻ này chưa đủ từ để tạo ván ghép cặp. Hãy chọn một bộ thẻ lớn hơn hoặc quay lại sau."
        secondaryLabel="Xem thư viện"
        secondaryTo="/library"
      />
    );
  }

  if (finished) {
    const wrongList = roundPairs.filter((card) => wrongCards.some((item) => item.id === card.id));
    const correctCount = roundPairs.length - wrongList.length;

    return (
      <div className="study-shell">
        <StudyTopBar
          deck={deck}
          modeLabel="Ghép cặp"
          progressPct={100}
          progressLabel={`${roundPairs.length}/${roundPairs.length} cặp`}
        />
        <main className="study-main">
          {isNewRecord && (
            <div className="feedback-banner is-correct mx-auto mb-4 mt-0 max-w-[760px]">
              <Trophy className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              <p className="font-bold">
                Kỷ lục mới cho bộ thẻ này: {formatDurationMs(elapsedMs)}!
              </p>
            </div>
          )}
          <StudySummary
            modeTitle="Ghép cặp"
            deckId={deck.id}
            deckTitle={deck.title}
            correctCount={correctCount}
            totalCount={roundPairs.length}
            wrongCards={wrongList}
            extraLabel="Thời gian"
            extraValue={`${formatDurationMs(elapsedMs)}${
              bestTimeMs !== undefined ? ` · Tốt nhất ${formatDurationMs(bestTimeMs)}` : ''
            }`}
            retryWrongLabel={`Ghép lại ${wrongList.length} cặp từ`}
            onRetryAll={() => startRound(deck.cards)}
            onRetryWrong={wrongList.length >= 2 ? () => startRound(wrongList) : undefined}
          />
        </main>
      </div>
    );
  }

  const progressPct = (matchedIds.length / roundPairs.length) * 100;

  return (
    <div className="study-shell">
      <StudyTopBar
        deck={deck}
        modeLabel="Ghép cặp"
        progressPct={progressPct}
        progressLabel={`${matchedIds.length}/${roundPairs.length} cặp`}
        actions={
          <>
            <span className="badge badge-neutral h-9 px-3 text-[13px] tabular">
              <Clock className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              {formatDurationMs(elapsedMs)}
            </span>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => startRound(deck.cards)}
              title="Chơi vòng mới"
              aria-label="Chơi vòng mới"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              <span className="hidden md:inline">Vòng mới</span>
            </button>
          </>
        }
      />

      <main className="study-main is-wide">
        <div className="match-stage">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[14px] text-[var(--text-2)]">
              Chọn một thẻ <strong className="text-[var(--text)]">tiếng Anh</strong> và một thẻ{' '}
              <strong className="text-[var(--text)]">nghĩa tiếng Việt</strong> tương ứng để ghép cặp.
            </p>
            <div className="flex items-center gap-2">
              <span className="badge badge-brand tabular">
                Đã ghép {matchedIds.length}/{roundPairs.length}
              </span>
              {bestTimeMs !== undefined && (
                <span className="badge badge-warning tabular">
                  <Trophy className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
                  Kỷ lục {formatDurationMs(bestTimeMs)}
                </span>
              )}
            </div>
          </div>

          <div className="match-grid">
            {tiles.map((tile) => {
              const isMatched = matchedIds.includes(tile.vocabId);
              const isSelected = selectedTile?.uid === tile.uid;
              const isMismatch = mismatchUids?.includes(tile.uid) ?? false;

              return (
                <button
                  key={tile.uid}
                  type="button"
                  disabled={isMatched}
                  aria-pressed={isSelected}
                  onClick={() => handleTileClick(tile)}
                  className={`match-tile is-${tile.kind} ${
                    isMatched ? 'is-matched' : isMismatch ? 'is-wrong' : isSelected ? 'is-selected' : ''
                  }`}
                >
                  {tile.kind === 'term' && tile.pos && <PosBadge pos={tile.pos} />}
                  <span>{tile.text}</span>
                  {tile.kind === 'term' && <IpaText ipa={tile.ipa} className="match-tile-ipa" />}
                </button>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
