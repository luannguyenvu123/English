import { describe, expect, it } from 'vitest';
import { cardsById, vocabCards } from '../data/vocabulary';
import {
  buildMultipleChoiceQuestion,
  generateMultipleChoiceQuiz,
  isTypingAnswerCorrect,
  pickDistractors,
} from './vocabQuizGenerator';
import { buildTestSession } from './testGenerator';

function createSeededRng(seed = 42): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

const officePool = vocabCards.filter((card) => {
  const raw = cardsById[card.id];
  return Boolean(raw);
});

describe('Bộ sinh câu hỏi trắc nghiệm từ vựng', () => {
  it('luôn sinh đủ 4 đáp án khác nhau và chỉ có 1 đáp án đúng', () => {
    const pool = vocabCards.slice(0, 60);
    const quiz = generateMultipleChoiceQuiz(pool, vocabCards, 'en-vi', 15, createSeededRng(123));

    expect(quiz).toHaveLength(15);
    for (const question of quiz) {
      expect(question.options).toHaveLength(4);
      expect(question.options.filter((option) => option.isCorrect)).toHaveLength(1);
      expect(question.options[question.correctIndex].isCorrect).toBe(true);
      expect(new Set(question.options.map((option) => option.text.trim().toLowerCase())).size).toBe(4);
    }
  });

  it('ưu tiên đáp án nhiễu cùng bộ thẻ khi bộ thẻ đủ lớn', () => {
    const target = cardsById['advice-n'];
    const pool = vocabCards.filter((card) =>
      ['advice-n', 'approval-n', 'decision-n', 'priority-n', 'procedure-n', 'policy-n'].includes(card.id)
    );

    const distractors = pickDistractors(target, pool, vocabCards, 'en-vi', 3, createSeededRng(7));
    expect(distractors).toHaveLength(3);
    for (const distractor of distractors) {
      expect(pool.map((card) => card.id)).toContain(distractor.id);
      expect(distractor.meaning.toLowerCase()).not.toBe(target.meaning.toLowerCase());
      expect(distractor.term.toLowerCase()).not.toBe(target.term.toLowerCase());
    }
  });

  it('hỗ trợ chiều Việt → Anh và vẫn đủ 4 đáp án khi bộ thẻ chỉ có 1 thẻ', () => {
    const single = cardsById['advice-n'];
    const question = buildMultipleChoiceQuestion(
      single,
      [single],
      vocabCards,
      'vi-en',
      createSeededRng(5)
    );

    expect(question.prompt).toBe(single.meaning);
    expect(question.options).toHaveLength(4);
    expect(new Set(question.options.map((option) => option.text)).size).toBe(4);
    expect(question.options[question.correctIndex].text).toBe(single.term);
  });

  it('chấp nhận alias và không phân biệt hoa thường khi trả lời tự luận', () => {
    const baggage = cardsById['baggage-n'];
    expect(baggage.aliases).toContain('luggage');
    expect(isTypingAnswerCorrect('baggage', baggage)).toBe(true);
    expect(isTypingAnswerCorrect('  Luggage ', baggage)).toBe(true);
    expect(isTypingAnswerCorrect('bag', baggage)).toBe(false);
  });

  it('bài kiểm tra tổng hợp có đủ 3 dạng câu hỏi và không hỏi tự luận với cụm từ', () => {
    const questions = buildTestSession(officePool, vocabCards, 20, createSeededRng(99));
    expect(questions).toHaveLength(20);

    const types = new Set(questions.map((question) => question.type));
    expect(types.has('multiple-choice')).toBe(true);
    expect(types.has('true-false')).toBe(true);
    expect(types.has('typing')).toBe(true);

    for (const question of questions) {
      if (question.type === 'typing') expect(question.target.isPhrase).toBe(false);
      if (question.type === 'true-false' && !question.isTrue) {
        expect(question.shownMeaning).not.toBe(question.target.meaning);
      }
    }
  });
});
