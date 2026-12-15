import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, Grid2x2, Trophy, XCircle } from 'lucide-react';
import { vocabList } from '../data';
import { storageService } from '../services/storage';
import { advanceLeitner, isKnownBySrsBox } from '../utils/leitner';
import {
  buildDeckCacheKey,
  buildStudySearchString,
  DECK_LABELS,
  filterVocabDeck,
  getPronounRoleInfo,
  parseDeckFiltersFromSearch,
} from '../utils/studyDeck';
import { Badge, Card, EmptyState } from '../components/ui';
import { StudySummary } from '../components/StudySummary';
import type { VocabItem } from '../types';

const PAIRS_PER_ROUND = 6;

interface MatchTile {
  uid: string;
  vocabId: string;
  kind: 'term' | 'meaning';
  text: string;
  subLabel?: string;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatMs(ms: number): string {
  return `${(ms / 1000).toFixed(1)} giây`;
}

export function StudyMatchPage() {
  const [searchParams] = useSearchParams();
  const filters = useMemo(() => parseDeckFiltersFromSearch(searchParams), [searchParams]);
  const backToStudyUrl = `/study?${buildStudySearchString(filters)}`;
  const deckKey = useMemo(() => buildDeckCacheKey(filters), [filters]);

  const deckItems = useMemo(() => {
    const prog = storageService.getProgress();
    return filterVocabDeck(vocabList, prog, filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.deck, filters.pos, filters.group, filters.type]);

  const [roundSeed, setRoundSeed] = useState(0);
  const [overridePool, setOverridePool] = useState<VocabItem[] | null>(null);

  const roundPairs = useMemo(() => {
    const pool = shuffle(overridePool ?? deckItems);
    const chosen: VocabItem[] = [];
    const seenMeanings = new Set<string>();
    const seenTerms = new Set<string>();

    for (const item of pool) {
      if (chosen.length >= PAIRS_PER_ROUND) break;
      const mKey = item.meaningVi.trim().toLowerCase();
      const tKey = item.term.trim().toLowerCase();
      if (seenMeanings.has(mKey) || seenTerms.has(tKey)) continue;
      seenMeanings.add(mKey);
      seenTerms.add(tKey);
      chosen.push(item);
    }
    return chosen;
  }, [overridePool, deckItems, roundSeed]);

  const tiles = useMemo<MatchTile[]>(() => {
    const termTiles: MatchTile[] = roundPairs.map((item) => {
      const role = getPronounRoleInfo(item);
      return {
        uid: `term-${item.id}`,
        vocabId: item.id,
        kind: 'term',
        text: item.term,
        subLabel: role.displayLabel ?? item.pos,
      };
    });
    const meaningTiles: MatchTile[] = roundPairs.map((item) => ({
      uid: `meaning-${item.id}`,
      vocabId: item.id,
      kind: 'meaning',
      text: item.meaningVi,
    }));
    return shuffle([...termTiles, ...meaningTiles]);
  }, [roundPairs]);

  const [selectedTile, setSelectedTile] = useState<MatchTile | null>(null);
  const [matchedVocabIds, setMatchedVocabIds] = useState<string[]>([]);
  const [mismatchPair, setMismatchPair] = useState<[string, string] | null>(null);
  const [wrongItems, setWrongItems] = useState<VocabItem[]>([]);
  const [startedAt, setStartedAt] = useState<number>(() => Date.now());
  const [elapsedMs, setElapsedMs] = useState(0);
  const [finished, setFinished] = useState(false);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [bestTimeMs, setBestTimeMs] = useState<number | undefined>(
    () => storageService.getProgress().matchBestTimesMs[deckKey]
  );

  useEffect(() => {
    setSelectedTile(null);
    setMatchedVocabIds([]);
    setMismatchPair(null);
    setWrongItems([]);
    setStartedAt(Date.now());
    setElapsedMs(0);
    setFinished(false);
    setIsNewRecord(false);
    setBestTimeMs(storageService.getProgress().matchBestTimesMs[deckKey]);
  }, [roundPairs, deckKey]);

  useEffect(() => {
    if (finished || roundPairs.length === 0) return;
    const interval = window.setInterval(() => {
      setElapsedMs(Date.now() - startedAt);
    }, 100);
    return () => window.clearInterval(interval);
  }, [finished, startedAt, roundPairs.length]);

  const recordSrs = (vocabId: string, isCorrect: boolean) => {
    const prog = storageService.getProgress();
    const nextSrs = advanceLeitner(prog.vocabSrs[vocabId], isCorrect);
    storageService.saveVocabSrsResult(vocabId, nextSrs, isKnownBySrsBox(nextSrs));
    window.dispatchEvent(new Event('app-progress-updated'));
  };

  const handleTileClick = (tile: MatchTile) => {
    if (finished || mismatchPair || matchedVocabIds.includes(tile.vocabId)) return;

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
      const nextMatched = [...matchedVocabIds, tile.vocabId];
      setMatchedVocabIds(nextMatched);
      setSelectedTile(null);
      recordSrs(tile.vocabId, true);

      if (nextMatched.length === roundPairs.length) {
        const finalDuration = Date.now() - startedAt;
        setElapsedMs(finalDuration);
        setFinished(true);
        const res = storageService.recordMatchBestTime(deckKey, finalDuration);
        setIsNewRecord(res.isNewRecord);
        setBestTimeMs(res.progress.matchBestTimesMs[deckKey]);
      }
    } else {
      const termVocabId = selectedTile.kind === 'term' ? selectedTile.vocabId : tile.vocabId;
      const wrongItem = roundPairs.find((p) => p.id === termVocabId);
      if (wrongItem) {
        setWrongItems((prev) =>
          prev.some((w) => w.id === wrongItem.id) ? prev : [...prev, wrongItem]
        );
      }
      recordSrs(termVocabId, false);
      setMismatchPair([selectedTile.uid, tile.uid]);
      setSelectedTile(null);
      window.setTimeout(() => {
        setMismatchPair(null);
      }, 500);
    }
  };

  const startNewRound = (retryWrong: boolean) => {
    if (retryWrong && wrongItems.length >= 2) {
      setOverridePool([...wrongItems]);
    } else {
      setOverridePool(null);
      setRoundSeed((s) => s + 1);
    }
  };

  if (roundPairs.length < 2) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10">
        <EmptyState
          icon={<Grid2x2 className="h-6 w-6" strokeWidth={1.85} aria-hidden="true" />}
          title="Cần ít nhất 2 thẻ khác nghĩa để chơi Ghép cặp"
          description="Vui lòng chọn bộ thẻ nhiều từ hơn để ghép cặp."
          action={
            <Link
              to={backToStudyUrl}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#B45309] px-5 py-2.5 text-sm font-bold text-white"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
              <span>Quay lại chọn bộ thẻ</span>
            </Link>
          }
        />
      </main>
    );
  }

  if (finished) {
    const cleanCorrect = roundPairs.length - wrongItems.length;
    return (
      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 space-y-4">
        {isNewRecord && (
          <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] dark:border-[#B45309] dark:bg-[#451A03]/60 p-4 flex items-center gap-2 text-[#92400E] dark:text-[#FDE68A] font-bold">
            <Trophy className="h-5 w-5 shrink-0" strokeWidth={1.85} aria-hidden="true" />
            <span>Kỷ lục mới cho bộ thẻ này: {formatMs(elapsedMs)}!</span>
          </div>
        )}
        <StudySummary
          modeTitle="Ghép cặp (Match)"
          deckLabel={DECK_LABELS[filters.deck]}
          correctCount={Math.max(0, cleanCorrect)}
          totalCount={roundPairs.length}
          wrongItems={wrongItems}
          extraMetricLabel="Thời gian hoàn thành"
          extraMetricValue={`${formatMs(elapsedMs)}${bestTimeMs ? ` (Tốt nhất: ${formatMs(bestTimeMs)})` : ''}`}
          backToStudyUrl={backToStudyUrl}
          onRetryAll={() => startNewRound(false)}
          onRetryWrong={wrongItems.length >= 2 ? () => startNewRound(true) : undefined}
        />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 space-y-5">
      <Card className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Link
            to={backToStudyUrl}
            className="inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 sm:px-2.5 py-1 text-xs font-bold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
            <span>Bộ thẻ</span>
          </Link>
          <h1 className="font-editorial text-lg sm:text-xl font-bold text-[var(--text-primary)]">
            Ghép cặp: {DECK_LABELS[filters.deck]}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono-num text-xs font-bold text-[var(--text-muted)]">
            Đã ghép: {matchedVocabIds.length}/{roundPairs.length}
          </span>
          {bestTimeMs !== undefined && (
            <Badge variant="warning" className="font-mono-num">
              Kỷ lục: {formatMs(bestTimeMs)}
            </Badge>
          )}
          <span className="font-mono-num inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface-muted)] px-3 py-1.5 text-sm font-bold text-[var(--text-primary)]">
            <Clock className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
            <span>{formatMs(elapsedMs)}</span>
          </span>
        </div>
      </Card>

      <p className="text-sm text-[var(--text-secondary)]">
        Bấm chọn 1 thẻ <strong className="text-[var(--text-primary)]">tiếng Anh</strong> và 1 thẻ{' '}
        <strong className="text-[var(--text-primary)]">nghĩa tiếng Việt</strong> tương ứng để ghép cặp.
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {tiles.map((tile) => {
          const isMatched = matchedVocabIds.includes(tile.vocabId);
          const isSelected = selectedTile?.uid === tile.uid;
          const isMismatch = mismatchPair?.includes(tile.uid) ?? false;

          let tileClass =
            'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]';
          if (isMatched) {
            tileClass =
              'border-[#059669] bg-[#ECFDF5] text-[#065F46] dark:bg-[#052E16] dark:text-[#A7F3D0] opacity-55 cursor-default';
          } else if (isMismatch) {
            tileClass =
              'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B] dark:bg-[#450A0A] dark:text-[#FECACA]';
          } else if (isSelected) {
            tileClass =
              'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-text)] ring-2 ring-[var(--accent-primary)]/40';
          }

          return (
            <button
              key={tile.uid}
              type="button"
              disabled={isMatched}
              aria-pressed={isSelected}
              onClick={() => handleTileClick(tile)}
              className={`min-h-[100px] rounded-xl border p-3.5 text-left transition-colors flex flex-col justify-between cursor-pointer ${tileClass}`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  {tile.kind === 'term' ? tile.subLabel ?? 'EN' : 'Nghĩa VI'}
                </span>
                {isMatched && (
                  <CheckCircle2 className="h-4 w-4 text-[#059669] dark:text-[#34D399] shrink-0" strokeWidth={2} aria-hidden="true" />
                )}
                {isMismatch && (
                  <XCircle className="h-4 w-4 text-[#DC2626] dark:text-[#F87171] shrink-0" strokeWidth={2} aria-hidden="true" />
                )}
              </div>
              <span className="mt-1 text-sm sm:text-base font-bold leading-snug break-words">
                {tile.text}
              </span>
            </button>
          );
        })}
      </div>
    </main>
  );
}
