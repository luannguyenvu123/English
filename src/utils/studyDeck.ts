import { isCardDue } from './leitner';
import type { LessonId, UserProgress, VocabItem, VocabType } from '../types';

export type DeckId =
  | 'all'
  | LessonId
  | 'unknown'
  | 'starred'
  | 'due';

export interface DeckFilterOptions {
  deck: DeckId;
  pos?: string; // 'all' | 'n' | 'v' | ...
  group?: string; // 'all' | group name
  type?: 'all' | VocabType;
}

export const DECK_LABELS: Record<DeckId, string> = {
  all: 'Tất cả từ vựng',
  noun: 'Bài 1: Danh từ',
  pronoun: 'Bài 2: Đại từ',
  adjective: 'Bài 3: Tính từ',
  adverb: 'Bài 4: Trạng từ',
  unknown: 'Chưa thuộc',
  starred: 'Đã gắn sao',
  due: 'Đến hạn ôn hôm nay',
};

export function getPronounRoleInfo(item: VocabItem): {
  /** Nhãn vai trò chi tiết hiển thị trên thẻ */
  displayLabel: string | null;
  /** Nhãn vai trò chuẩn hóa dùng để gom nhóm đáp án nhiễu */
  matchGroup: string | null;
} {
  if (item.type !== 'pronounForm') {
    return { displayLabel: null, matchGroup: null };
  }

  if (item.note && item.note.startsWith('Vai trò:')) {
    const rawRole = item.note.replace(/^Vai trò:\s*/, '').split('.')[0].trim();
    // Gom "Đại từ phản thân (số ít)" và "(số nhiều)" vào chung nhóm "Đại từ phản thân"
    const normalized = rawRole.replace(/\s*\([^)]+\)\s*$/, '').trim();
    return {
      displayLabel: rawRole,
      matchGroup: normalized,
    };
  }

  if (item.group === 'ĐẠI TỪ CHỈ ĐỊNH') {
    return { displayLabel: 'Đại từ chỉ định', matchGroup: 'Đại từ chỉ định' };
  }
  if (item.group === 'ĐẠI TỪ BẤT ĐỊNH') {
    return { displayLabel: 'Đại từ bất định', matchGroup: 'Đại từ bất định' };
  }

  return { displayLabel: item.group || 'Dạng đại từ', matchGroup: item.group || 'Dạng đại từ' };
}

/**
 * Lấy phần ghi chú sạch (bỏ dòng "Vai trò: ..." vì đã hiển thị thành nhãn riêng cho pronounForm)
 */
export function getCleanVocabNote(item: VocabItem): string | null {
  if (!item.note) return null;
  const cleaned = item.note.replace(/^Vai trò:\s*[^.]+\.?\s*/i, '').trim();
  return cleaned || null;
}

export function filterVocabDeck(
  items: VocabItem[],
  progress: UserProgress,
  options: DeckFilterOptions,
  now: Date = new Date()
): VocabItem[] {
  return items.filter((item) => {
    const { deck, pos = 'all', group = 'all', type = 'all' } = options;

    if (deck === 'noun' || deck === 'pronoun' || deck === 'adjective' || deck === 'adverb') {
      if (!item.lessonIds.includes(deck)) return false;
    } else if (deck === 'unknown') {
      if (progress.knownVocabIds.includes(item.id)) return false;
    } else if (deck === 'starred') {
      if (!progress.starredVocabIds.includes(item.id)) return false;
    } else if (deck === 'due') {
      if (!isCardDue(progress.vocabSrs[item.id], now)) return false;
    }

    if (pos !== 'all' && item.pos !== pos) return false;
    if (group !== 'all' && item.group !== group) return false;
    if (type !== 'all' && item.type !== type) return false;

    return true;
  });
}

export function parseDeckFiltersFromSearch(searchParams: URLSearchParams): DeckFilterOptions {
  const rawDeck = searchParams.get('deck') ?? 'all';
  const validDecks: DeckId[] = ['all', 'noun', 'pronoun', 'adjective', 'adverb', 'unknown', 'starred', 'due'];
  const deck: DeckId = validDecks.includes(rawDeck as DeckId) ? (rawDeck as DeckId) : 'all';

  const rawType = searchParams.get('type') ?? 'all';
  const validTypes = ['all', 'word', 'phrase', 'pronounForm'];
  const type = (validTypes.includes(rawType) ? rawType : 'all') as DeckFilterOptions['type'];

  return {
    deck,
    pos: searchParams.get('pos') ?? 'all',
    group: searchParams.get('group') ?? 'all',
    type,
  };
}

export function buildStudySearchString(options: DeckFilterOptions): string {
  const params = new URLSearchParams();
  params.set('deck', options.deck);
  if (options.pos && options.pos !== 'all') params.set('pos', options.pos);
  if (options.group && options.group !== 'all') params.set('group', options.group);
  if (options.type && options.type !== 'all') params.set('type', options.type);
  return params.toString();
}

export function buildDeckCacheKey(options: DeckFilterOptions): string {
  return [
    options.deck,
    options.pos ?? 'all',
    options.group ?? 'all',
    options.type ?? 'all',
  ].join('|');
}
