import { describe, expect, it } from 'vitest';
import { cardsById, topicDecks, vocabCards, resolveDeck, isSmartDeckId } from './index';
import type { UserProgress } from '../types';

const emptyProgress: UserProgress = {
  knownVocabIds: [],
  starredVocabIds: [],
  vocabSrs: {},
  themePreference: 'system',
  lastDeckId: null,
  activityByDay: {},
  matchBestTimesMs: {},
  sessionsCompleted: 0,
};

describe('Kho từ vựng và bộ thẻ chủ đề', () => {
  it('dùng lại dữ liệu gốc, bỏ dạng đại từ ngữ pháp và gộp từ trùng', () => {
    expect(vocabCards.length).toBe(540);
    expect(vocabCards.some((card) => card.term === 'myself')).toBe(false);
    expect(vocabCards.filter((card) => card.term === 'fast')).toHaveLength(1);
    expect(vocabCards.filter((card) => card.term === 'increase')).toHaveLength(1);
    expect(vocabCards.filter((card) => card.term === 'ID card')).toHaveLength(1);
    expect(vocabCards.every((card) => card.pos.length > 0)).toBe(true);
    expect(vocabCards.find((card) => card.term === 'advice')?.pos).toBe('n');
    expect(vocabCards.find((card) => card.term === 'agree')?.pos).toBe('v');
    expect(vocabCards.find((card) => card.term === 'available')?.pos).toBe('adj');
    expect(vocabCards.find((card) => card.term === 'quickly')?.pos).toBe('adv');
  });

  it('mọi thẻ đều có phiên âm IPA hợp lệ', () => {
    expect(vocabCards.every((card) => typeof card.ipa === 'string' && /^\/.+\/$/.test(card.ipa))).toBe(
      true
    );
    expect(vocabCards.find((card) => card.term === 'housing')?.ipa).toBe('/ˈhaʊ.zɪŋ/');
    expect(vocabCards.find((card) => card.term === 'ID card')?.ipa).toBe('/ɪd kɑrd/');
  });

  it('mọi thẻ đều thuộc đúng một bộ thẻ chủ đề và không có id lạ', () => {
    const seen = new Set<string>();
    for (const deck of topicDecks) {
      for (const id of deck.cardIds) {
        expect(cardsById[id]).toBeDefined();
        expect(seen.has(id)).toBe(false);
        seen.add(id);
      }
    }
    expect(seen.size).toBe(vocabCards.length);
  });

  it('bộ thẻ thông minh due và starred phản ánh đúng tiến độ', () => {
    const now = new Date('2026-12-28T10:00:00.000Z');
    const progress: UserProgress = {
      ...emptyProgress,
      starredVocabIds: ['advice-n', 'agreement-n'],
      vocabSrs: {
        'advice-n': {
          box: 1,
          dueAt: '2026-12-27T10:00:00.000Z',
          correctCount: 0,
          wrongCount: 1,
        },
        'agreement-n': {
          box: 4,
          dueAt: '2027-01-04T10:00:00.000Z',
          correctCount: 4,
          wrongCount: 0,
        },
      },
    };

    const dueDeck = resolveDeck('due', progress, now);
    expect(dueDeck?.cards.map((card) => card.id)).toEqual(['advice-n']);

    const starredDeck = resolveDeck('starred', progress, now);
    expect(starredDeck?.cards.map((card) => card.id)).toEqual(['advice-n', 'agreement-n']);

    expect(isSmartDeckId('all')).toBe(true);
    expect(isSmartDeckId('office')).toBe(false);
  });
});
