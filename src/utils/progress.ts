import { vocabCards } from '../data/vocabulary';
import type { ResolvedDeck, UserProgress } from '../types';
import { countDueCards } from './leitner';
import { getStreak } from './date';

export interface DeckProgress {
  total: number;
  mastered: number;
  learning: number;
  fresh: number;
  due: number;
  masteredPct: number;
  startedPct: number;
}

export type DeckStatus = 'new' | 'learning' | 'mastered';

export function getDeckProgress(
  deck: ResolvedDeck,
  progress: UserProgress,
  now: Date = new Date()
): DeckProgress {
  const known = new Set(progress.knownVocabIds);
  let mastered = 0;
  let learning = 0;
  let fresh = 0;

  for (const card of deck.cards) {
    if (known.has(card.id)) {
      mastered += 1;
    } else if (progress.vocabSrs[card.id]) {
      learning += 1;
    } else {
      fresh += 1;
    }
  }

  const total = deck.cards.length;
  const due = countDueCards(deck.cards, progress.vocabSrs, now);
  const masteredPct = total > 0 ? Math.round((mastered / total) * 100) : 0;
  const startedPct = total > 0 ? Math.round(((mastered + learning) / total) * 100) : 0;

  return { total, mastered, learning, fresh, due, masteredPct, startedPct };
}

export function getDeckStatus(deck: ResolvedDeck, progress: UserProgress): DeckStatus {
  const stats = getDeckProgress(deck, progress);
  if (stats.total > 0 && stats.mastered === stats.total) return 'mastered';
  if (stats.mastered > 0 || stats.learning > 0) return 'learning';
  return 'new';
}

export interface OverallStats {
  total: number;
  mastered: number;
  learning: number;
  fresh: number;
  dueToday: number;
  starred: number;
  masteredPct: number;
  accuracyPct: number | null;
  reviewedCount: number;
  streak: number;
}

export function getOverallStats(
  progress: UserProgress,
  now: Date = new Date()
): OverallStats {
  const known = new Set(progress.knownVocabIds);
  const starred = new Set(progress.starredVocabIds);
  let mastered = 0;
  let learning = 0;
  let fresh = 0;
  let correct = 0;
  let wrong = 0;

  for (const card of vocabCards) {
    if (known.has(card.id)) mastered += 1;
    else if (progress.vocabSrs[card.id]) learning += 1;
    else fresh += 1;

    const srs = progress.vocabSrs[card.id];
    if (srs) {
      correct += srs.correctCount;
      wrong += srs.wrongCount;
    }
  }

  const total = vocabCards.length;
  const attempts = correct + wrong;

  return {
    total,
    mastered,
    learning,
    fresh,
    dueToday: countDueCards(vocabCards, progress.vocabSrs, now),
    starred: vocabCards.filter((card) => starred.has(card.id)).length,
    masteredPct: total > 0 ? Math.round((mastered / total) * 100) : 0,
    accuracyPct: attempts > 0 ? Math.round((correct / attempts) * 100) : null,
    reviewedCount: attempts,
    streak: getStreak(progress.activityByDay, now),
  };
}

export interface TrickyCard {
  card: (typeof vocabCards)[number];
  wrongCount: number;
  correctCount: number;
  box: number;
}

/** Những từ người học từng trả lời sai và chưa thuộc, ưu tiên từ sai nhiều nhất. */
export function getTrickyCards(progress: UserProgress, limit = 8): TrickyCard[] {
  const known = new Set(progress.knownVocabIds);
  const items: TrickyCard[] = [];

  for (const card of vocabCards) {
    const srs = progress.vocabSrs[card.id];
    if (!srs || known.has(card.id) || srs.wrongCount <= 0) continue;
    items.push({
      card,
      wrongCount: srs.wrongCount,
      correctCount: srs.correctCount,
      box: srs.box,
    });
  }

  items.sort((a, b) => {
    if (b.wrongCount !== a.wrongCount) return b.wrongCount - a.wrongCount;
    if (a.box !== b.box) return a.box - b.box;
    return a.card.term.localeCompare(b.card.term);
  });

  return items.slice(0, limit);
}
