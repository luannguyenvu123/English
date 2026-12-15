import lessonsRaw from './lessons.json';
import questionsRaw from './questions.json';
import vocabRaw from './vocab.json';
import glossaryRaw from './glossary.json';
import vocabTablesRaw from './vocab-tables.json';
import type { GlossaryEntry, Lesson, LessonId, Question, QuizScopeId, VocabItem } from '../types';

export const lessons = lessonsRaw as Lesson[];
export const questions = questionsRaw as Question[];
export const vocabList = vocabRaw as VocabItem[];
export const glossaryList = glossaryRaw as GlossaryEntry[];
export const vocabTables = vocabTablesRaw as {
  determinerTable: { category: string; items: string }[];
  pronounTable: {
    personLabel: string;
    subject: string;
    object: string;
    possessiveAdj: string;
    possessivePronoun: string;
    reflexive: string;
    meanings: string;
  }[];
};

export function getLessonById(id: string | undefined): Lesson | undefined {
  return lessons.find((l) => l.id === id);
}

export function getQuestionsForScope(scopeId: QuizScopeId): Question[] {
  if (scopeId === 'mixed') {
    return questions.filter((q) => q.lessonId === 'adverb' && q.part === 'B');
  }
  if (scopeId === 'adverb') {
    return questions.filter((q) => q.lessonId === 'adverb' && q.part === 'A');
  }
  return questions.filter((q) => q.lessonId === scopeId);
}

export function getQuestionById(id: string): Question | undefined {
  return questions.find((q) => q.id === id);
}

export function getVocabByLesson(lessonId: LessonId): VocabItem[] {
  return vocabList.filter((v) => v.lessonIds.includes(lessonId));
}
