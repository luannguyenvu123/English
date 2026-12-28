import { isCardDue } from '../utils/leitner';
import type { ResolvedDeck, UserProgress, VocabCard } from '../types';
import { allVocabIds, cardsById, vocabCards } from './vocabulary';
import { isSmartDeckId, smartDeckMeta, topicDecks } from './decks';

export { vocabCards, cardsById, allVocabIds } from './vocabulary';
export { topicDecks, smartDeckMeta, SMART_DECK_IDS, isSmartDeckId } from './decks';

function cardsFromIds(ids: string[]): VocabCard[] {
  return ids.map((id) => cardsById[id]).filter(Boolean);
}

export function resolveDeck(
  deckId: string | undefined,
  progress: UserProgress,
  now: Date = new Date()
): ResolvedDeck | undefined {
  if (!deckId) return undefined;

  if (isSmartDeckId(deckId)) {
    const meta = smartDeckMeta.find((item) => item.id === deckId)!;

    if (deckId === 'all') {
      return {
        ...meta,
        kind: 'smart',
        cardIds: allVocabIds,
        cards: vocabCards,
      };
    }

    if (deckId === 'due') {
      const dueCards = vocabCards
        .filter((card) => isCardDue(progress.vocabSrs[card.id], now))
        .sort((a, b) => {
          const dueA = new Date(progress.vocabSrs[a.id].dueAt).getTime();
          const dueB = new Date(progress.vocabSrs[b.id].dueAt).getTime();
          if (dueA !== dueB) return dueA - dueB;
          return progress.vocabSrs[a.id].box - progress.vocabSrs[b.id].box;
        });

      return {
        ...meta,
        kind: 'smart',
        cardIds: dueCards.map((card) => card.id),
        cards: dueCards,
      };
    }

    const starred = vocabCards.filter((card) => progress.starredVocabIds.includes(card.id));
    return {
      ...meta,
      kind: 'smart',
      cardIds: starred.map((card) => card.id),
      cards: starred,
    };
  }

  const topic = topicDecks.find((item) => item.id === deckId);
  if (!topic) return undefined;

  const cards = cardsFromIds(topic.cardIds);
  return {
    ...topic,
    kind: 'topic',
    cards,
  };
}

export function getAllDecks(progress: UserProgress, now: Date = new Date()): ResolvedDeck[] {
  return [
    ...smartDeckMeta.map((meta) => resolveDeck(meta.id, progress, now)!),
    ...topicDecks.map((deck) => resolveDeck(deck.id, progress, now)!),
  ];
}

export const VOCAB_TOTAL = vocabCards.length;
