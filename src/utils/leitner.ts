/**
 * Bộ lập lịch ôn tập ngắt quãng kiểu Leitner (5 hộp).
 * Mọi hằng số khoảng cách ngày ôn đặt tập trung ở đây để dễ điều chỉnh.
 */

import type { LeitnerBox, VocabCard, VocabSrsState } from '../types';

/** Khoảng cách ngày ôn lại cho từng hộp (Hộp 1..5) */
export const LEITNER_INTERVAL_DAYS: Record<LeitnerBox, number> = {
  1: 0, // Ôn ngay trong ngày / phiên tiếp theo
  2: 1, // Sau 1 ngày
  3: 3, // Sau 3 ngày
  4: 7, // Sau 7 ngày
  5: 14, // Sau 14 ngày
};

/** Thẻ đạt từ hộp này trở lên được coi là "đã thuộc" */
export const KNOWN_BOX_THRESHOLD: LeitnerBox = 4;

const DAY_MS = 24 * 60 * 60 * 1000;

export function calculateDueAt(box: LeitnerBox, now: Date = new Date()): string {
  const days = LEITNER_INTERVAL_DAYS[box];
  return new Date(now.getTime() + days * DAY_MS).toISOString();
}

export function advanceLeitner(
  prev: VocabSrsState | undefined,
  isCorrect: boolean,
  now: Date = new Date()
): VocabSrsState {
  const prevBox: LeitnerBox = prev?.box ?? 1;
  const nextBox: LeitnerBox = isCorrect
    ? ((Math.min(5, prevBox + 1) as LeitnerBox) || 2)
    : 1;

  // Nếu là thẻ mới trả lời đúng lần đầu, lên thẳng hộp 2
  const resolvedBox: LeitnerBox = !prev && isCorrect ? 2 : nextBox;

  return {
    box: resolvedBox,
    dueAt: calculateDueAt(resolvedBox, now),
    correctCount: (prev?.correctCount ?? 0) + (isCorrect ? 1 : 0),
    wrongCount: (prev?.wrongCount ?? 0) + (isCorrect ? 0 : 1),
    lastReviewedAt: now.toISOString(),
  };
}

export function isCardDue(srs: VocabSrsState | undefined, now: Date = new Date()): boolean {
  if (!srs) return false;
  const dueMs = new Date(srs.dueAt).getTime();
  if (Number.isNaN(dueMs)) return false;
  return dueMs <= now.getTime();
}

export function isKnownBySrsBox(srs: VocabSrsState | undefined): boolean {
  return Boolean(srs && srs.box >= KNOWN_BOX_THRESHOLD);
}

/**
 * Đếm số thẻ đến hạn ôn hôm nay trong danh sách thẻ.
 */
export function countDueCards(
  items: VocabCard[],
  vocabSrs: Record<string, VocabSrsState>,
  now: Date = new Date()
): number {
  let count = 0;
  for (const item of items) {
    if (isCardDue(vocabSrs[item.id], now)) {
      count++;
    }
  }
  return count;
}

/**
 * Xây dựng hàng đợi học cho 1 phiên Leitner:
 * 1) Thẻ đã có lịch sử và đến hạn ôn (ưu tiên hạn cũ nhất, hộp thấp hơn).
 * 2) Thẻ mới (chưa từng học qua SRS).
 */
export function buildLearnQueue(
  items: VocabCard[],
  vocabSrs: Record<string, VocabSrsState>,
  now: Date = new Date(),
  limit?: number
): VocabCard[] {
  const dueItems: VocabCard[] = [];
  const newItems: VocabCard[] = [];

  for (const item of items) {
    const srs = vocabSrs[item.id];
    if (!srs) {
      newItems.push(item);
    } else if (isCardDue(srs, now)) {
      dueItems.push(item);
    }
  }

  dueItems.sort((a, b) => {
    const srsA = vocabSrs[a.id];
    const srsB = vocabSrs[b.id];
    const timeDiff = new Date(srsA.dueAt).getTime() - new Date(srsB.dueAt).getTime();
    if (timeDiff !== 0) return timeDiff;
    return srsA.box - srsB.box;
  });

  const combined = [...dueItems, ...newItems];
  return typeof limit === 'number' ? combined.slice(0, limit) : combined;
}
