import { describe, expect, it } from 'vitest';
import {
  advanceLeitner,
  buildLearnQueue,
  countDueCards,
  isCardDue,
  isKnownBySrsBox,
  KNOWN_BOX_THRESHOLD,
  LEITNER_INTERVAL_DAYS,
} from './leitner';
import type { VocabItem, VocabSrsState } from '../types';

function makeVocab(id: string, term: string): VocabItem {
  return {
    id,
    term,
    pos: 'n',
    meaningVi: `nghĩa ${term}`,
    group: 'DANH TỪ',
    type: 'word',
    aliases: [],
    related: [],
    lessonIds: ['noun'],
    sourceFile: 'vocab-noun.txt',
  };
}

describe('Bộ lập lịch Leitner 5 hộp', () => {
  const baseNow = new Date('2026-12-14T10:00:00.000Z');

  it('thẻ mới trả lời đúng lần đầu lên hộp 2 và đặt dueAt theo khoảng cách hộp 2', () => {
    const next = advanceLeitner(undefined, true, baseNow);
    expect(next.box).toBe(2);
    expect(next.correctCount).toBe(1);
    expect(next.wrongCount).toBe(0);

    const expectedDue = new Date(
      baseNow.getTime() + LEITNER_INTERVAL_DAYS[2] * 24 * 60 * 60 * 1000
    ).toISOString();
    expect(next.dueAt).toBe(expectedDue);
    expect(isKnownBySrsBox(next)).toBe(false);
  });

  it('trả lời đúng liên tiếp tăng hộp đến tối đa 5, và đạt hộp >= 4 được coi là đã thuộc', () => {
    let srs = advanceLeitner(undefined, true, baseNow); // -> hộp 2
    expect(srs.box).toBe(2);
    expect(isKnownBySrsBox(srs)).toBe(false);

    srs = advanceLeitner(srs, true, baseNow); // -> hộp 3
    expect(srs.box).toBe(3);
    expect(isKnownBySrsBox(srs)).toBe(false);

    srs = advanceLeitner(srs, true, baseNow); // -> hộp 4
    expect(srs.box).toBe(KNOWN_BOX_THRESHOLD);
    expect(isKnownBySrsBox(srs)).toBe(true);

    srs = advanceLeitner(srs, true, baseNow); // -> hộp 5
    expect(srs.box).toBe(5);
    expect(isKnownBySrsBox(srs)).toBe(true);

    // Đã ở hộp 5 vẫn giữ nguyên ở hộp 5
    srs = advanceLeitner(srs, true, baseNow);
    expect(srs.box).toBe(5);
    expect(srs.correctCount).toBe(5);
  });

  it('trả lời sai ở bất kỳ hộp nào cũng đưa về hộp 1 và tăng wrongCount', () => {
    const box4: VocabSrsState = {
      box: 4,
      dueAt: baseNow.toISOString(),
      correctCount: 3,
      wrongCount: 0,
    };

    const next = advanceLeitner(box4, false, baseNow);
    expect(next.box).toBe(1);
    expect(next.correctCount).toBe(3);
    expect(next.wrongCount).toBe(1);
    expect(isKnownBySrsBox(next)).toBe(false);
    expect(next.dueAt).toBe(baseNow.toISOString());
  });

  it('buildLearnQueue ưu tiên thẻ đến hạn (cũ nhất trước), rồi đến thẻ mới, bỏ qua thẻ chưa đến hạn', () => {
    const items = [
      makeVocab('new-1', 'alpha'),
      makeVocab('future-1', 'beta'),
      makeVocab('due-newer', 'gamma'),
      makeVocab('due-older', 'delta'),
    ];

    const vocabSrs: Record<string, VocabSrsState> = {
      'future-1': {
        box: 3,
        dueAt: '2026-12-20T10:00:00.000Z',
        correctCount: 2,
        wrongCount: 0,
      },
      'due-newer': {
        box: 2,
        dueAt: '2026-12-14T09:00:00.000Z',
        correctCount: 1,
        wrongCount: 0,
      },
      'due-older': {
        box: 1,
        dueAt: '2026-12-12T08:00:00.000Z',
        correctCount: 0,
        wrongCount: 1,
      },
    };

    expect(isCardDue(vocabSrs['future-1'], baseNow)).toBe(false);
    expect(isCardDue(vocabSrs['due-newer'], baseNow)).toBe(true);
    expect(countDueCards(items, vocabSrs, baseNow)).toBe(2);

    const queue = buildLearnQueue(items, vocabSrs, baseNow);
    expect(queue.map((i) => i.id)).toEqual(['due-older', 'due-newer', 'new-1']);
  });
});
