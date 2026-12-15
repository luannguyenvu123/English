import { getPronounRoleInfo } from './studyDeck';
import type { VocabItem } from '../types';

export type VocabQuizDirection = 'en-vi' | 'vi-en';

export interface VocabQuizOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface VocabQuizQuestion {
  target: VocabItem;
  direction: VocabQuizDirection;
  prompt: string;
  options: VocabQuizOption[];
  correctIndex: number;
}

function normalizeStr(s: string): string {
  return s.trim().toLowerCase();
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getOptionText(item: VocabItem, direction: VocabQuizDirection): string {
  if (direction === 'en-vi') {
    return item.meaningVi;
  }
  const role = getPronounRoleInfo(item);
  if (role.displayLabel && item.note?.startsWith('Vai trò:')) {
    return `${item.term} (${role.displayLabel})`;
  }
  return item.term;
}

function sharesLesson(a: VocabItem, b: VocabItem): boolean {
  return a.lessonIds.some((lid) => b.lessonIds.includes(lid));
}

/**
 * Chọn tối đa 3 đáp án nhiễu theo đúng quy tắc:
 * - Không trùng nghĩa (`meaningVi`) và không trùng `term` (trừ khi pronounForm khác vai trò nhưng vẫn kiểm tra text hiển thị).
 * - Không trùng text hiển thị giữa các lựa chọn.
 * - Với thẻ đại từ (`pronounForm`), ưu tiên thẻ cùng vai trò.
 * - Với thẻ thường, ưu tiên thẻ cùng loại từ (`pos`) và cùng bài (`lessonIds`).
 */
export function pickDistractors(
  target: VocabItem,
  deckPool: VocabItem[],
  allVocab: VocabItem[],
  direction: VocabQuizDirection,
  count: number = 3,
  rng: () => number = Math.random
): VocabItem[] {
  const targetMeaning = normalizeStr(target.meaningVi);
  const targetTerm = normalizeStr(target.term);
  const correctText = normalizeStr(getOptionText(target, direction));

  const usedTexts = new Set<string>([correctText]);
  const selectedIds = new Set<string>([target.id]);
  const picked: VocabItem[] = [];

  const isEligible = (candidate: VocabItem): boolean => {
    if (selectedIds.has(candidate.id)) return false;
    if (normalizeStr(candidate.meaningVi) === targetMeaning) return false;
    // Với thẻ không phải pronounForm thì không lấy từ trùng term
    if (target.type !== 'pronounForm' && normalizeStr(candidate.term) === targetTerm) {
      return false;
    }
    const text = normalizeStr(getOptionText(candidate, direction));
    if (usedTexts.has(text)) return false;
    return true;
  };

  const tryFromBucket = (candidates: VocabItem[]) => {
    const shuffled = shuffleWithRng(candidates, rng);
    for (const c of shuffled) {
      if (picked.length >= count) break;
      if (!isEligible(c)) continue;
      picked.push(c);
      selectedIds.add(c.id);
      usedTexts.add(normalizeStr(getOptionText(c, direction)));
    }
  };

  if (target.type === 'pronounForm') {
    const targetRole = getPronounRoleInfo(target).matchGroup;
    tryFromBucket(
      deckPool.filter(
        (c) => c.type === 'pronounForm' && getPronounRoleInfo(c).matchGroup === targetRole
      )
    );
    tryFromBucket(
      allVocab.filter(
        (c) => c.type === 'pronounForm' && getPronounRoleInfo(c).matchGroup === targetRole
      )
    );
    tryFromBucket(deckPool.filter((c) => c.pos === target.pos));
    tryFromBucket(allVocab.filter((c) => c.pos === target.pos));
  } else {
    // Ưu tiên 1: cùng pos và cùng bài trong bộ đang học
    tryFromBucket(deckPool.filter((c) => c.pos === target.pos && sharesLesson(c, target)));
    // Ưu tiên 2: cùng pos và cùng bài trong toàn kho từ vựng
    tryFromBucket(allVocab.filter((c) => c.pos === target.pos && sharesLesson(c, target)));
    // Ưu tiên 3: cùng pos trong bộ hoặc toàn kho
    tryFromBucket(deckPool.filter((c) => c.pos === target.pos));
    tryFromBucket(allVocab.filter((c) => c.pos === target.pos));
    // Ưu tiên 4: cùng bài
    tryFromBucket(deckPool.filter((c) => sharesLesson(c, target)));
    tryFromBucket(allVocab.filter((c) => sharesLesson(c, target)));
  }

  // Fallback cuối cùng nếu vẫn chưa đủ 3 nhiễu
  if (picked.length < count) {
    tryFromBucket(allVocab);
  }

  return picked;
}

export function buildVocabQuizQuestion(
  target: VocabItem,
  deckPool: VocabItem[],
  allVocab: VocabItem[],
  direction: VocabQuizDirection,
  rng: () => number = Math.random
): VocabQuizQuestion {
  const distractors = pickDistractors(target, deckPool, allVocab, direction, 3, rng);
  const rawOptions: VocabQuizOption[] = [
    { id: target.id, text: getOptionText(target, direction), isCorrect: true },
    ...distractors.map((d) => ({
      id: d.id,
      text: getOptionText(d, direction),
      isCorrect: false,
    })),
  ];

  const shuffled = shuffleWithRng(rawOptions, rng);
  const correctIndex = shuffled.findIndex((o) => o.isCorrect);

  const role = getPronounRoleInfo(target);
  let prompt = target.term;
  if (direction === 'vi-en') {
    prompt = target.meaningVi;
  } else if (role.displayLabel && target.note?.startsWith('Vai trò:')) {
    prompt = `${target.term} (${role.displayLabel})`;
  }

  return {
    target,
    direction,
    prompt,
    options: shuffled,
    correctIndex,
  };
}

export function generateVocabQuiz(
  deckPool: VocabItem[],
  allVocab: VocabItem[],
  direction: VocabQuizDirection,
  limit: number = 15,
  rng: () => number = Math.random
): VocabQuizQuestion[] {
  const selectedTargets = shuffleWithRng(deckPool, rng).slice(0, limit);
  return selectedTargets.map((target) =>
    buildVocabQuizQuestion(target, deckPool, allVocab, direction, rng)
  );
}
