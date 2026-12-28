import type { VocabCard } from '../types';
import {
  buildMultipleChoiceQuestion,
  pickDistractors,
  shuffleWithRng,
  type MultipleChoiceQuestion,
} from './vocabQuizGenerator';

export interface MultipleChoiceTestQuestion extends MultipleChoiceQuestion {
  type: 'multiple-choice';
  id: string;
}

export interface TypingTestQuestion {
  type: 'typing';
  id: string;
  target: VocabCard;
  prompt: string;
}

export interface TrueFalseTestQuestion {
  type: 'true-false';
  id: string;
  target: VocabCard;
  isTrue: boolean;
  shownMeaning: string;
}

export type TestQuestion = MultipleChoiceTestQuestion | TypingTestQuestion | TrueFalseTestQuestion;

const TYPE_PATTERN: TestQuestion['type'][] = [
  'multiple-choice',
  'true-false',
  'typing',
  'multiple-choice',
  'typing',
  'true-false',
  'multiple-choice',
  'true-false',
];

/**
 * Tạo một bài kiểm tra tổng hợp gồm 3 dạng câu hỏi:
 * trắc nghiệm, đúng/sai và tự luận. Cụm từ dài không bị hỏi tự luận để tránh quá khó.
 */
export function buildTestSession(
  pool: VocabCard[],
  allVocab: VocabCard[],
  limit = 20,
  rng: () => number = Math.random
): TestQuestion[] {
  const targets = shuffleWithRng(pool, rng).slice(0, limit);
  const questions: TestQuestion[] = [];

  targets.forEach((target, index) => {
    let desired = TYPE_PATTERN[index % TYPE_PATTERN.length];
    if (desired === 'typing' && target.isPhrase) {
      desired = index % 2 === 0 ? 'multiple-choice' : 'true-false';
    }

    const id = `${target.id}-${index}`;

    if (desired === 'multiple-choice') {
      const direction = rng() < 0.5 ? 'en-vi' : 'vi-en';
      const question = buildMultipleChoiceQuestion(target, pool, allVocab, direction, rng);
      questions.push({ ...question, type: 'multiple-choice', id });
      return;
    }

    if (desired === 'typing') {
      questions.push({ type: 'typing', id, target, prompt: target.meaning });
      return;
    }

    const isTrue = rng() < 0.5;
    let shownMeaning = target.meaning;
    let resolvedIsTrue = isTrue;

    if (!isTrue) {
      const wrong = pickDistractors(target, pool, allVocab, 'en-vi', 1, rng)[0];
      if (wrong) shownMeaning = wrong.meaning;
      else resolvedIsTrue = true;
    }

    questions.push({
      type: 'true-false',
      id,
      target,
      isTrue: resolvedIsTrue,
      shownMeaning,
    });
  });

  return shuffleWithRng(questions, rng);
}
