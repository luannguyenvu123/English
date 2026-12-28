import vocabRaw from './vocab.json';
import ipaRaw from './ipa.json';
import type { VocabCard } from '../types';

interface RawVocabItem {
  id: string;
  term: string;
  pos: string;
  meaningVi: string;
  type: 'word' | 'phrase' | 'pronounForm';
  aliases?: string[];
  collocation?: string;
}

/**
 * Nguồn từ vựng duy nhất của ứng dụng: dùng lại vocab.json có sẵn.
 * - Bỏ các dòng biến đổi đại từ (bảng ngữ pháp, không phải thẻ từ vựng).
 * - Gộp các mục trùng mặt chữ (ví dụ fast, increase, ID card).
 * - Làm sạch nghĩa hiển thị: nếu nguồn có nhiều cách diễn đạt ngăn bởi "|",
 *   chọn cách diễn đạt đầy đủ nhất thay vì hiển thị dấu "|".
 */
function cleanMeaning(raw: string): string {
  const parts = raw
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length <= 1) return raw.trim();

  return parts.reduce((best, current) => (current.length > best.length ? current : best), parts[0]);
}

function normalizeAliases(aliases: string[] | undefined, term: string): string[] {
  if (!aliases?.length) return [];
  const termKey = term.trim().toLowerCase();
  const seen = new Set<string>();
  const result: string[] = [];
  for (const alias of aliases) {
    const cleaned = alias.trim();
    const key = cleaned.toLowerCase();
    if (!cleaned || key === termKey || seen.has(key)) continue;
    seen.add(key);
    result.push(cleaned);
  }
  return result;
}

function buildCards(): VocabCard[] {
  const raw = vocabRaw as RawVocabItem[];
  const seenTerms = new Set<string>();
  const cards: VocabCard[] = [];

  for (const item of raw) {
    if (item.type === 'pronounForm') continue;

    const term = item.term.trim();
    const key = term.toLowerCase();
    if (!term || seenTerms.has(key)) continue;

    const meaning = cleanMeaning(item.meaningVi);
    if (!meaning) continue;

    seenTerms.add(key);
    const collocation = item.collocation?.trim();
    const ipa = (ipaRaw as Record<string, string>)[key];

    cards.push({
      id: item.id,
      term,
      pos: item.pos.trim().toLowerCase(),
      ipa: ipa || undefined,
      meaning,
      aliases: normalizeAliases(item.aliases, term),
      collocation: collocation || undefined,
      isPhrase: item.type === 'phrase' || term.includes(' '),
    });
  }

  return cards;
}

export const vocabCards: VocabCard[] = buildCards();

export const cardsById: Record<string, VocabCard> = Object.fromEntries(
  vocabCards.map((card) => [card.id, card])
);

export const allVocabIds: string[] = vocabCards.map((card) => card.id);
