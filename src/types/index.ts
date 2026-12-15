export type LessonId = 'noun' | 'pronoun' | 'adjective' | 'adverb';
export type QuizScopeId = LessonId | 'mixed';
export type OptionKey = 'A' | 'B' | 'C' | 'D';
export type ThemePreference = 'light' | 'dark' | 'system';

export interface TableBlock {
  type: 'table';
  headers: string[];
  rows: string[][];
}

export interface ParagraphBlock {
  type: 'paragraph';
  text: string;
}

export interface BulletItem {
  text: string;
  translationVi?: string | null;
  children?: BulletItem[];
}

export interface ListBlock {
  type: 'list';
  ordered: boolean;
  items: BulletItem[];
}

export interface CalloutBlock {
  type: 'callout';
  label: string;
  text: string;
  items?: BulletItem[];
}

export type TheoryBlock = TableBlock | ParagraphBlock | ListBlock | CalloutBlock;

export interface LessonSubsection {
  id: string;
  title: string;
  blocks: TheoryBlock[];
}

export interface LessonSection {
  id: string;
  title: string;
  blocks: TheoryBlock[];
  subsections: LessonSubsection[];
  /** Câu hỏi gắn với mục này để hiển thị trong "Kiểm tra nhanh" và "Thử ngay" */
  quickCheckQuestionIds: string[];
}

export interface Lesson {
  id: LessonId;
  order: number;
  title: string;
  englishTitle: string;
  summaryBlocks: TheoryBlock[];
  sections: LessonSection[];
  /** Bảng tham khảo thêm (ví dụ: Từ hạn định & lượng từ ở bài Danh từ, Bảng đại từ 5 cột ở bài Đại từ) */
  extraReferenceTables?: {
    title: string;
    description?: string;
    headers: string[];
    rows: string[][];
  }[];
  /** Gợi ý tự đánh giá cuối bài từ file gốc */
  selfAssessmentNote?: string;
  passingScore?: number;
  totalExercises: number;
}

export interface Question {
  id: string;
  lessonId: LessonId;
  sectionId?: string;
  part?: 'A' | 'B';
  numberInSource: number;
  stem: string;
  options: Record<OptionKey, string>;
  answer: OptionKey;
  explanationVi: string;
  translationVi: string | null;
  answerStatus: 'ai-generated';
}

export type VocabType = 'word' | 'phrase' | 'pronounForm';

export interface RelatedWord {
  term: string;
  pos: string;
  meaningVi?: string;
}

export interface VocabItem {
  id: string;
  term: string;
  pos: string;
  meaningVi: string;
  group: string;
  type: VocabType;
  aliases: string[];
  collocation?: string;
  note?: string;
  uncountable?: boolean;
  isPerson?: boolean;
  pluralForm?: string;
  related: RelatedWord[];
  lessonIds: LessonId[];
  sourceFile: string;
  /* Dự phòng mở rộng (không đổi schema) */
  exampleSentence?: string;
  srsLevel?: number;
  nextReviewAt?: string;
}

export interface GlossaryEntry {
  key: string;
  terms: string[];
  label: string;
  shortVi: string;
  example?: string;
}

export interface QuizAttempt {
  id: string;
  scopeId: QuizScopeId;
  mode: 'practice' | 'test' | 'retry-mistakes';
  score: number;
  total: number;
  durationSeconds: number;
  wrongQuestionIds: string[];
  completedAt: string;
}

export type LeitnerBox = 1 | 2 | 3 | 4 | 5;

export interface VocabSrsState {
  box: LeitnerBox;
  dueAt: string;
  correctCount: number;
  wrongCount: number;
  lastReviewedAt?: string;
}

export interface UserProgress {
  lastLessonId: LessonId | null;
  /** Lưu các câu đã từng trả lời đúng theo từng bài */
  correctQuestionIdsByLesson: Record<QuizScopeId, string[]>;
  /** Sổ câu sai gom từ tất cả bài */
  mistakeQuestionIds: string[];
  /** Từ vựng đã đánh dấu thuộc (nguồn duy nhất dùng chung Tab Từ vựng, Flashcard, Leitner >= hộp 4) */
  knownVocabIds: string[];
  /** Lịch sử các lần làm bài ngữ pháp */
  quizHistory: QuizAttempt[];
  /** Giai đoạn 4: Lựa chọn giao diện (mặc định 'system') */
  themePreference: ThemePreference;
  /** Giai đoạn 4: Thẻ từ vựng đã gắn sao */
  starredVocabIds: string[];
  /** Giai đoạn 4: Trạng thái hộp Leitner 1-5 cho từng thẻ từ vựng */
  vocabSrs: Record<string, VocabSrsState>;
  /** Giai đoạn 4: Thời gian hoàn thành nhanh nhất (ms) cho chế độ Ghép cặp theo khóa bộ thẻ */
  matchBestTimesMs: Record<string, number>;
}
