import type { VocabCard } from '../types';

export type QuizDirection = 'en-vi' | 'vi-en';

export interface QuizOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface MultipleChoiceQuestion {
  target: VocabCard;
  direction: QuizDirection;
  prompt: string;
  options: QuizOption[];
  correctIndex: number;
}

export function normalizeText(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

function normalizeAnswer(value: string): string {
  return normalizeText(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[.,!?;:]+$/g, '');
}

export function shuffleWithRng<T>(items: T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getOptionText(card: VocabCard, direction: QuizDirection): string {
  return direction === 'en-vi' ? card.meaning : card.term;
}

export function buildPrompt(card: VocabCard, direction: QuizDirection): string {
  return direction === 'en-vi' ? card.term : card.meaning;
}

/**
 * Chọn tối đa 3 đáp án nhiễu:
 * - Không trùng từ, không trùng nghĩa, không trùng nội dung hiển thị.
 * - Ưu tiên thẻ cùng bộ và cùng dạng (từ đơn / cụm từ) để câu hỏi có độ khó đồng đều.
 */
export function pickDistractors(
  target: VocabCard,
  deckPool: VocabCard[],
  allVocab: VocabCard[],
  direction: QuizDirection,
  count = 3,
  rng: () => number = Math.random
): VocabCard[] {
  const targetTerm = normalizeText(target.term);
  const targetMeaning = normalizeText(target.meaning);
  const usedTexts = new Set<string>([normalizeText(getOptionText(target, direction))]);
  const selectedIds = new Set<string>([target.id]);
  const picked: VocabCard[] = [];

  const isEligible = (candidate: VocabCard): boolean => {
    if (selectedIds.has(candidate.id)) return false;
    if (normalizeText(candidate.term) === targetTerm) return false;
    if (normalizeText(candidate.meaning) === targetMeaning) return false;
    const text = normalizeText(getOptionText(candidate, direction));
    return !usedTexts.has(text);
  };

  const pickFrom = (candidates: VocabCard[]) => {
    for (const candidate of shuffleWithRng(candidates, rng)) {
      if (picked.length >= count) break;
      if (!isEligible(candidate)) continue;
      picked.push(candidate);
      selectedIds.add(candidate.id);
      usedTexts.add(normalizeText(getOptionText(candidate, direction)));
    }
  };

  pickFrom(deckPool.filter((card) => card.isPhrase === target.isPhrase));
  pickFrom(deckPool);
  pickFrom(allVocab.filter((card) => card.isPhrase === target.isPhrase));
  pickFrom(allVocab);

  return picked;
}

export function buildMultipleChoiceQuestion(
  target: VocabCard,
  deckPool: VocabCard[],
  allVocab: VocabCard[],
  direction: QuizDirection,
  rng: () => number = Math.random
): MultipleChoiceQuestion {
  const distractors = pickDistractors(target, deckPool, allVocab, direction, 3, rng);
  const rawOptions: QuizOption[] = [
    { id: target.id, text: getOptionText(target, direction), isCorrect: true },
    ...distractors.map((card) => ({
      id: card.id,
      text: getOptionText(card, direction),
      isCorrect: false,
    })),
  ];
  const options = shuffleWithRng(rawOptions, rng);

  return {
    target,
    direction,
    prompt: buildPrompt(target, direction),
    options,
    correctIndex: options.findIndex((option) => option.isCorrect),
  };
}

export function generateMultipleChoiceQuiz(
  deckPool: VocabCard[],
  allVocab: VocabCard[],
  direction: QuizDirection,
  limit = 15,
  rng: () => number = Math.random
): MultipleChoiceQuestion[] {
  const targets = shuffleWithRng(deckPool, rng).slice(0, limit);
  return targets.map((target) =>
    buildMultipleChoiceQuestion(target, deckPool, allVocab, direction, rng)
  );
}

/** Kiểm tra câu trả lời tự luận: chấp nhận từ chính và các alias, không phân biệt hoa thường. */
export function isTypingAnswerCorrect(input: string, card: VocabCard): boolean {
  const normalized = normalizeAnswer(input);
  if (!normalized) return false;
  return [card.term, ...card.aliases].some((answer) => normalizeAnswer(answer) === normalized);
}
