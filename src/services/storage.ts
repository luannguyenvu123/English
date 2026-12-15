import type {
  LessonId,
  QuizAttempt,
  QuizScopeId,
  ThemePreference,
  UserProgress,
  VocabSrsState,
} from '../types';

export const PROGRESS_STORAGE_KEY = 'toeic_part5_beginner_progress_v1';

const DEFAULT_PROGRESS: UserProgress = {
  lastLessonId: null,
  correctQuestionIdsByLesson: {
    noun: [],
    pronoun: [],
    adjective: [],
    adverb: [],
    mixed: [],
  },
  mistakeQuestionIds: [],
  knownVocabIds: [],
  quizHistory: [],
  themePreference: 'system',
  starredVocabIds: [],
  vocabSrs: {},
  matchBestTimesMs: {},
};

/**
 * Interface chuẩn cho Storage Service.
 * Giai đoạn đầu lưu bằng localStorage; về sau chỉ cần thay phần cài đặt này bằng API backend.
 */
export interface IStorageService {
  getProgress(): UserProgress;
  setLastLesson(lessonId: LessonId): UserProgress;
  recordQuestionResult(scopeId: QuizScopeId, questionId: string, isCorrect: boolean): UserProgress;
  recordQuizAttempt(attempt: QuizAttempt): UserProgress;
  removeMistake(questionId: string): UserProgress;
  toggleKnownVocab(vocabId: string): UserProgress;
  setKnownVocab(vocabId: string, known: boolean): UserProgress;
  toggleStarredVocab(vocabId: string): UserProgress;
  getThemePreference(): ThemePreference;
  setThemePreference(theme: ThemePreference): UserProgress;
  saveVocabSrsResult(vocabId: string, nextSrs: VocabSrsState, isKnownBySrs: boolean): UserProgress;
  recordMatchBestTime(deckKey: string, durationMs: number): { progress: UserProgress; isNewRecord: boolean };
  resetAll(): void;
}

function safeRead(): UserProgress {
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_PROGRESS);
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      lastLessonId: parsed.lastLessonId ?? null,
      correctQuestionIdsByLesson: {
        noun: parsed.correctQuestionIdsByLesson?.noun ?? [],
        pronoun: parsed.correctQuestionIdsByLesson?.pronoun ?? [],
        adjective: parsed.correctQuestionIdsByLesson?.adjective ?? [],
        adverb: parsed.correctQuestionIdsByLesson?.adverb ?? [],
        mixed: parsed.correctQuestionIdsByLesson?.mixed ?? [],
      },
      mistakeQuestionIds: parsed.mistakeQuestionIds ?? [],
      knownVocabIds: parsed.knownVocabIds ?? [],
      quizHistory: parsed.quizHistory ?? [],
      themePreference:
        parsed.themePreference === 'light' ||
        parsed.themePreference === 'dark' ||
        parsed.themePreference === 'system'
          ? parsed.themePreference
          : 'system',
      starredVocabIds: parsed.starredVocabIds ?? [],
      vocabSrs: parsed.vocabSrs ?? {},
      matchBestTimesMs: parsed.matchBestTimesMs ?? {},
    };
  } catch {
    return structuredClone(DEFAULT_PROGRESS);
  }
}

function safeWrite(progress: UserProgress): UserProgress {
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage hoặc đầy bộ nhớ
  }
  return progress;
}

export const storageService: IStorageService = {
  getProgress() {
    return safeRead();
  },

  setLastLesson(lessonId) {
    const current = safeRead();
    current.lastLessonId = lessonId;
    return safeWrite(current);
  },

  recordQuestionResult(scopeId, questionId, isCorrect) {
    const current = safeRead();
    const list = current.correctQuestionIdsByLesson[scopeId] ?? [];

    if (isCorrect) {
      if (!list.includes(questionId)) {
        list.push(questionId);
      }
      // Làm đúng thì xóa khỏi Sổ câu sai
      current.mistakeQuestionIds = current.mistakeQuestionIds.filter((id) => id !== questionId);
    } else {
      if (!current.mistakeQuestionIds.includes(questionId)) {
        current.mistakeQuestionIds.push(questionId);
      }
    }

    current.correctQuestionIdsByLesson[scopeId] = list;
    return safeWrite(current);
  },

  recordQuizAttempt(attempt) {
    const current = safeRead();
    current.quizHistory = [attempt, ...current.quizHistory].slice(0, 30);
    return safeWrite(current);
  },

  removeMistake(questionId) {
    const current = safeRead();
    current.mistakeQuestionIds = current.mistakeQuestionIds.filter((id) => id !== questionId);
    return safeWrite(current);
  },

  toggleKnownVocab(vocabId) {
    const current = safeRead();
    const isKnown = current.knownVocabIds.includes(vocabId);
    if (isKnown) {
      current.knownVocabIds = current.knownVocabIds.filter((id) => id !== vocabId);
    } else {
      current.knownVocabIds = [...current.knownVocabIds, vocabId];
    }
    return safeWrite(current);
  },

  setKnownVocab(vocabId, known) {
    const current = safeRead();
    const exists = current.knownVocabIds.includes(vocabId);
    if (known && !exists) {
      current.knownVocabIds = [...current.knownVocabIds, vocabId];
    } else if (!known && exists) {
      current.knownVocabIds = current.knownVocabIds.filter((id) => id !== vocabId);
    }
    return safeWrite(current);
  },

  toggleStarredVocab(vocabId) {
    const current = safeRead();
    if (current.starredVocabIds.includes(vocabId)) {
      current.starredVocabIds = current.starredVocabIds.filter((id) => id !== vocabId);
    } else {
      current.starredVocabIds = [...current.starredVocabIds, vocabId];
    }
    return safeWrite(current);
  },

  getThemePreference() {
    return safeRead().themePreference;
  },

  setThemePreference(theme) {
    const current = safeRead();
    current.themePreference = theme;
    return safeWrite(current);
  },

  saveVocabSrsResult(vocabId, nextSrs, isKnownBySrs) {
    const current = safeRead();
    current.vocabSrs[vocabId] = nextSrs;
    if (isKnownBySrs) {
      if (!current.knownVocabIds.includes(vocabId)) {
        current.knownVocabIds = [...current.knownVocabIds, vocabId];
      }
    } else {
      current.knownVocabIds = current.knownVocabIds.filter((id) => id !== vocabId);
    }
    return safeWrite(current);
  },

  recordMatchBestTime(deckKey, durationMs) {
    const current = safeRead();
    const prevBest = current.matchBestTimesMs[deckKey];
    const isNewRecord = prevBest === undefined || durationMs < prevBest;
    if (isNewRecord) {
      current.matchBestTimesMs[deckKey] = durationMs;
      safeWrite(current);
    }
    return { progress: current, isNewRecord };
  },

  resetAll() {
    try {
      window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
    } catch {
      // Bỏ qua lỗi
    }
  },
};
