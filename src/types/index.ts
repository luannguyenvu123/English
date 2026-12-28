export type ThemePreference = 'light' | 'dark' | 'system';

export type LeitnerBox = 1 | 2 | 3 | 4 | 5;

/** Một thẻ từ vựng đã được làm sạch để hiển thị (không mang nhãn ngữ pháp). */
export interface VocabCard {
  id: string;
  term: string;
  /** Từ loại viết tắt từ dữ liệu gốc: n, v, adj, adv, prep, phrase, v/n... */
  pos: string;
  /** Phiên âm IPA kiểu Cambridge: /ˈhaʊ.zɪŋ/ */
  ipa?: string;
  meaning: string;
  aliases: string[];
  collocation?: string;
  isPhrase: boolean;
}

export type DeckIconName =
  | 'briefcase'
  | 'users'
  | 'chart'
  | 'wallet'
  | 'plane'
  | 'factory'
  | 'messages'
  | 'clock'
  | 'sparkles'
  | 'layers'
  | 'calendar'
  | 'star';

export type DeckAccent =
  | 'blue'
  | 'violet'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'cyan'
  | 'orange'
  | 'teal'
  | 'indigo';

export interface TopicDeckDefinition {
  id: string;
  title: string;
  description: string;
  icon: DeckIconName;
  accent: DeckAccent;
  cardIds: string[];
}

export type DeckKind = 'topic' | 'smart';

export interface ResolvedDeck {
  id: string;
  title: string;
  description: string;
  icon: DeckIconName;
  accent: DeckAccent;
  kind: DeckKind;
  cardIds: string[];
  cards: VocabCard[];
}

export interface VocabSrsState {
  box: LeitnerBox;
  dueAt: string;
  correctCount: number;
  wrongCount: number;
  lastReviewedAt?: string;
}

export interface UserProgress {
  knownVocabIds: string[];
  starredVocabIds: string[];
  vocabSrs: Record<string, VocabSrsState>;
  themePreference: ThemePreference;
  lastDeckId: string | null;
  activityByDay: Record<string, number>;
  matchBestTimesMs: Record<string, number>;
  sessionsCompleted: number;
  /** Thời điểm cập nhật gần nhất, dùng để gộp tiến độ giữa các thiết bị. */
  updatedAt?: string;
}

export type StudyMode = 'flashcards' | 'learn' | 'test' | 'match';
