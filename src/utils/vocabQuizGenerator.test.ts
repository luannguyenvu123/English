import { describe, expect, it } from 'vitest';
import vocabData from '../data/vocab.json';
import { buildVocabQuizQuestion, generateVocabQuiz, pickDistractors } from './vocabQuizGenerator';
import { getPronounRoleInfo } from './studyDeck';
import type { VocabItem } from '../types';

const allVocab = vocabData as VocabItem[];

// Bộ tạo số giả ngẫu nhiên tất định để test ổn định
function createSeededRng(seed = 42): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe('Bộ sinh đáp án nhiễu Trắc nghiệm từ vựng', () => {
  it('luôn sinh đủ 4 đáp án khác nhau và không trùng nghĩa với đáp án đúng (Anh -> Việt)', () => {
    const nounPool = allVocab.filter((v) => v.lessonIds.includes('noun'));
    const rng = createSeededRng(123);
    const quiz = generateVocabQuiz(nounPool, allVocab, 'en-vi', 15, rng);

    expect(quiz).toHaveLength(15);
    for (const q of quiz) {
      expect(q.options).toHaveLength(4);
      const correctCount = q.options.filter((o) => o.isCorrect).length;
      expect(correctCount).toBe(1);
      expect(q.options[q.correctIndex].isCorrect).toBe(true);

      const uniqueTexts = new Set(q.options.map((o) => o.text.trim().toLowerCase()));
      expect(uniqueTexts.size).toBe(4);
    }
  });

  it('ưu tiên chọn đáp án nhiễu cùng loại từ (pos) và cùng bài', () => {
    const target = allVocab.find((v) => v.id === 'agreement-n');
    expect(target).toBeDefined();
    const nounPool = allVocab.filter((v) => v.lessonIds.includes('noun'));

    const distractors = pickDistractors(
      target!,
      nounPool,
      allVocab,
      'en-vi',
      3,
      createSeededRng(7)
    );

    expect(distractors).toHaveLength(3);
    for (const d of distractors) {
      expect(d.pos).toBe('n');
      expect(d.lessonIds).toContain('noun');
      expect(d.meaningVi.toLowerCase()).not.toBe(target!.meaningVi.toLowerCase());
    }
  });

  it('với thẻ đại từ (pronounForm), đáp án nhiễu cùng vai trò (kể cả hàng It, You, He)', () => {
    const pronounPool = allVocab.filter((v) => v.type === 'pronounForm');
    // Kiểm tra hàng It (its - Tính từ sở hữu), He (his - Đại từ sở hữu), You (yourself - Phản thân)
    const testIds = [
      'pronounform-its-tinh-tu-so-huu',
      'pronounform-his-ai-tu-so-huu',
      'pronounform-yourself-ai-tu-phan-than-so-it',
    ];

    for (const id of testIds) {
      const target = allVocab.find((v) => v.id === id);
      expect(target).toBeDefined();
      const targetRole = getPronounRoleInfo(target!).matchGroup;
      const distractors = pickDistractors(
        target!,
        pronounPool,
        allVocab,
        'en-vi',
        3,
        createSeededRng(99)
      );

      expect(distractors).toHaveLength(3);
      for (const d of distractors) {
        expect(d.type).toBe('pronounForm');
        expect(getPronounRoleInfo(d).matchGroup).toBe(targetRole);
      }
    }
  });

  it('hỗ trợ chiều Việt -> Anh và phân biệt 2 vai trò trùng mặt chữ của "his"', () => {
    const hisPossPron = allVocab.find((v) => v.id === 'pronounform-his-ai-tu-so-huu');
    expect(hisPossPron).toBeDefined();

    const pronounPool = allVocab.filter((v) => v.type === 'pronounForm');
    const q = buildVocabQuizQuestion(
      hisPossPron!,
      pronounPool,
      allVocab,
      'vi-en',
      createSeededRng(11)
    );

    expect(q.prompt).toBe(hisPossPron!.meaningVi);
    expect(q.options).toHaveLength(4);
    expect(q.options[q.correctIndex].text).toContain('his');
    expect(q.options[q.correctIndex].text).toContain('Đại từ sở hữu');
    const uniqueTexts = new Set(q.options.map((o) => o.text.trim().toLowerCase()));
    expect(uniqueTexts.size).toBe(4);
  });

  it('vẫn đủ 4 đáp án hợp lệ khi bộ thẻ đang lọc chỉ có 1 thẻ duy nhất', () => {
    const singleTarget = allVocab.find((v) => v.id === 'advice-n')!;
    const q = buildVocabQuizQuestion(
      singleTarget,
      [singleTarget],
      allVocab,
      'en-vi',
      createSeededRng(5)
    );

    expect(q.options).toHaveLength(4);
    expect(new Set(q.options.map((o) => o.text)).size).toBe(4);
  });
});
