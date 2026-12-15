/**
 * Script parse 4 file từ vựng gốc trong english-learning-docs/docs/vocab/
 * Xuất ra:
 *  - src/data/vocab.json
 *  - src/data/vocab-tables.json (bảng Từ hạn định & lượng từ cho bài Danh từ, bảng Đại từ 5 cột cho bài Đại từ)
 *  - docs/vocab-review.md (báo cáo kiểm tra, từ gộp, từ tách A/B, dòng nghi vấn)
 *
 * Chạy: npm run parse:vocab
 */

import fs from 'node:fs';
import path from 'node:path';

type LessonId = 'noun' | 'pronoun' | 'adjective' | 'adverb';
type VocabType = 'word' | 'phrase' | 'pronounForm';

interface RelatedWord {
  term: string;
  pos: string;
  meaningVi?: string;
}

interface VocabItem {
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
  // Dự phòng mở rộng GĐ4 (Flashcard / Spaced Repetition)
  exampleSentence?: string;
  srsLevel?: number;
  nextReviewAt?: string;
}

interface PronounTableRow {
  personLabel: string;
  subject: string;
  object: string;
  possessiveAdj: string;
  possessivePronoun: string;
  reflexive: string;
  meanings: string;
}

interface DeterminerRow {
  category: string;
  items: string;
}

const ROOT = process.cwd();
const VOCAB_DIR = path.join(ROOT, 'english-learning-docs', 'docs', 'vocab');
const OUT_DATA_DIR = path.join(ROOT, 'src', 'data');
const OUT_DOCS_DIR = path.join(ROOT, 'docs');

const FILES: { lessonId: LessonId; fileName: string }[] = [
  { lessonId: 'noun', fileName: 'vocab-noun.txt' },
  { lessonId: 'pronoun', fileName: 'vocab-pronoun.txt' },
  { lessonId: 'adjective', fileName: 'vocab-adjective.txt' },
  { lessonId: 'adverb', fileName: 'vocab-adverb.txt' },
];

// Bảng 5 cột đại từ được định nghĩa tường minh để không map sai vị trí của It (4 dạng), You (2 phản thân), He (his lặp 2 lần)
const PRONOUN_FORMS_EXPLICIT: {
  row: PronounTableRow;
  forms: { term: string; role: string; meaningVi: string; note?: string }[];
}[] = [
  {
    row: {
      personLabel: 'Ngôi 1 số ít',
      subject: 'I',
      object: 'me',
      possessiveAdj: 'my',
      possessivePronoun: 'mine',
      reflexive: 'myself',
      meanings: 'tôi / tôi (tân ngữ) / của tôi / cái của tôi / chính tôi',
    },
    forms: [
      { term: 'I', role: 'Chủ ngữ', meaningVi: 'tôi' },
      { term: 'me', role: 'Tân ngữ', meaningVi: 'tôi (tân ngữ)' },
      { term: 'my', role: 'Tính từ sở hữu', meaningVi: 'của tôi' },
      { term: 'mine', role: 'Đại từ sở hữu', meaningVi: 'cái của tôi' },
      { term: 'myself', role: 'Đại từ phản thân', meaningVi: 'chính tôi' },
    ],
  },
  {
    row: {
      personLabel: 'Ngôi 2',
      subject: 'you',
      object: 'you',
      possessiveAdj: 'your',
      possessivePronoun: 'yours',
      reflexive: 'yourself, yourselves',
      meanings: 'bạn / bạn (tân ngữ) / của bạn / cái của bạn / chính bạn, chính các bạn',
    },
    forms: [
      { term: 'you', role: 'Chủ ngữ', meaningVi: 'bạn, các bạn' },
      { term: 'you', role: 'Tân ngữ', meaningVi: 'bạn, các bạn (tân ngữ)' },
      { term: 'your', role: 'Tính từ sở hữu', meaningVi: 'của bạn' },
      { term: 'yours', role: 'Đại từ sở hữu', meaningVi: 'cái của bạn' },
      { term: 'yourself', role: 'Đại từ phản thân (số ít)', meaningVi: 'chính bạn' },
      { term: 'yourselves', role: 'Đại từ phản thân (số nhiều)', meaningVi: 'chính các bạn' },
    ],
  },
  {
    row: {
      personLabel: 'Ngôi 3 số ít (nam)',
      subject: 'he',
      object: 'him',
      possessiveAdj: 'his',
      possessivePronoun: 'his',
      reflexive: 'himself',
      meanings: 'anh ấy / anh ấy (tân ngữ) / của anh ấy / cái của anh ấy / chính anh ấy',
    },
    forms: [
      { term: 'he', role: 'Chủ ngữ', meaningVi: 'anh ấy' },
      { term: 'him', role: 'Tân ngữ', meaningVi: 'anh ấy (tân ngữ)' },
      { term: 'his', role: 'Tính từ sở hữu', meaningVi: 'của anh ấy (+ danh từ)' },
      { term: 'his', role: 'Đại từ sở hữu', meaningVi: 'cái của anh ấy (đứng một mình)' },
      { term: 'himself', role: 'Đại từ phản thân', meaningVi: 'chính anh ấy' },
    ],
  },
  {
    row: {
      personLabel: 'Ngôi 3 số ít (nữ)',
      subject: 'she',
      object: 'her',
      possessiveAdj: 'her',
      possessivePronoun: 'hers',
      reflexive: 'herself',
      meanings: 'cô ấy / cô ấy (tân ngữ) / của cô ấy / cái của cô ấy / chính cô ấy',
    },
    forms: [
      { term: 'she', role: 'Chủ ngữ', meaningVi: 'cô ấy' },
      { term: 'her', role: 'Tân ngữ', meaningVi: 'cô ấy (tân ngữ)' },
      { term: 'her', role: 'Tính từ sở hữu', meaningVi: 'của cô ấy (+ danh từ)' },
      { term: 'hers', role: 'Đại từ sở hữu', meaningVi: 'cái của cô ấy' },
      { term: 'herself', role: 'Đại từ phản thân', meaningVi: 'chính cô ấy' },
    ],
  },
  {
    row: {
      personLabel: 'Ngôi 3 số ít (vật)',
      subject: 'it',
      object: 'it',
      possessiveAdj: 'its',
      possessivePronoun: '— (không có)',
      reflexive: 'itself',
      meanings: 'nó / nó (tân ngữ) / của nó / chính nó',
    },
    forms: [
      { term: 'it', role: 'Chủ ngữ', meaningVi: 'nó' },
      { term: 'it', role: 'Tân ngữ', meaningVi: 'nó (tân ngữ)' },
      { term: 'its', role: 'Tính từ sở hữu', meaningVi: 'của nó', note: 'Không có đại từ sở hữu cho "it"' },
      { term: 'itself', role: 'Đại từ phản thân', meaningVi: 'chính nó' },
    ],
  },
  {
    row: {
      personLabel: 'Ngôi 1 số nhiều',
      subject: 'we',
      object: 'us',
      possessiveAdj: 'our',
      possessivePronoun: 'ours',
      reflexive: 'ourselves',
      meanings: 'chúng tôi / chúng tôi (tân ngữ) / của chúng tôi / cái của chúng tôi / chính chúng tôi',
    },
    forms: [
      { term: 'we', role: 'Chủ ngữ', meaningVi: 'chúng tôi' },
      { term: 'us', role: 'Tân ngữ', meaningVi: 'chúng tôi (tân ngữ)' },
      { term: 'our', role: 'Tính từ sở hữu', meaningVi: 'của chúng tôi' },
      { term: 'ours', role: 'Đại từ sở hữu', meaningVi: 'cái của chúng tôi' },
      { term: 'ourselves', role: 'Đại từ phản thân', meaningVi: 'chính chúng tôi' },
    ],
  },
  {
    row: {
      personLabel: 'Ngôi 3 số nhiều',
      subject: 'they',
      object: 'them',
      possessiveAdj: 'their',
      possessivePronoun: 'theirs',
      reflexive: 'themselves',
      meanings: 'họ / họ (tân ngữ) / của họ / cái của họ / chính họ',
    },
    forms: [
      { term: 'they', role: 'Chủ ngữ', meaningVi: 'họ' },
      { term: 'them', role: 'Tân ngữ', meaningVi: 'họ (tân ngữ)' },
      { term: 'their', role: 'Tính từ sở hữu', meaningVi: 'của họ' },
      { term: 'theirs', role: 'Đại từ sở hữu', meaningVi: 'cái của họ' },
      { term: 'themselves', role: 'Đại từ phản thân', meaningVi: 'chính họ' },
    ],
  },
];

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function isGroupHeader(line: string): boolean {
  if (!line || line.includes(':')) return false;
  // Loại bỏ phần giải thích trong ngoặc như "(xếp theo bảng chữ cái)"
  const main = line.replace(/\([^)]*\)/g, '').trim();
  if (!main) return false;
  // Toàn bộ chữ cái viết hoa (hỗ trợ tiếng Việt)
  return main === main.toUpperCase() && /[A-ZÀ-Ỹ]/.test(main);
}

function cleanGroupName(line: string): string {
  return line.replace(/\([^)]*\)/g, '').trim();
}

function normalizeTerm(raw: string): string {
  const t = raw.trim();
  // Giữ viết hoa với các từ viết tắt hoặc tên riêng như ID card, English, I
  if (t === 'I' || /^ID\b/.test(t)) return t;
  return t.charAt(0).toLowerCase() + t.slice(1);
}

interface ParsedMeta {
  uncountable?: boolean;
  isPerson?: boolean;
  pluralForm?: string;
  notes: string[];
  related: RelatedWord[];
}

function parseTrailingSegments(segments: string[]): ParsedMeta {
  const meta: ParsedMeta = { notes: [], related: [] };

  for (const rawSeg of segments) {
    const seg = rawSeg.trim();
    if (!seg) continue;

    // Gặp "không đếm được"
    if (/không đếm được/i.test(seg)) {
      meta.uncountable = true;
      if (seg.toLowerCase() !== 'không đếm được') {
        meta.notes.push(seg);
      }
      continue;
    }

    // "chỉ người" hoặc "chỉ người, danh từ đuôi -ive"
    if (/chỉ người/i.test(seg)) {
      meta.isPerson = true;
      const parts = seg.split(',').map((s) => s.trim());
      for (const p of parts) {
        if (p.toLowerCase() !== 'chỉ người') {
          meta.notes.push(p);
        }
      }
      continue;
    }

    // "số nhiều: xxx"
    const pluralMatch = seg.match(/^số nhiều:\s*(.+)$/i);
    if (pluralMatch) {
      meta.pluralForm = pluralMatch[1].trim();
      continue;
    }

    // "gốc: near"
    const rootMatch = seg.match(/^gốc:\s*(.+)$/i);
    if (rootMatch) {
      meta.related.push({ term: rootMatch[1].trim(), pos: '' });
      continue;
    }

    // "danh từ đuôi -ive" / "danh từ đuôi -al"
    if (/^danh từ đuôi/i.test(seg)) {
      meta.notes.push(seg);
      continue;
    }

    // Dạng từ liên quan: "decide (v), decisive (adj), ..." hoặc "candidacy (n): sự ứng cử"
    const relPieces = seg.split(/,\s*(?=[a-zA-Z])/).map((s) => s.trim());
    let allLookLikeRelated = true;
    const foundRelated: RelatedWord[] = [];

    for (const rp of relPieces) {
      const m = rp.match(/^([a-zA-Z\s-]+?)\s*\(([a-z/]+)\)(?::\s*(.+))?$/);
      if (m) {
        foundRelated.push({
          term: m[1].trim(),
          pos: m[2].trim(),
          ...(m[3] ? { meaningVi: m[3].trim() } : {}),
        });
      } else {
        allLookLikeRelated = false;
      }
    }

    if (allLookLikeRelated && foundRelated.length > 0) {
      meta.related.push(...foundRelated);
    } else {
      meta.notes.push(seg);
    }
  }

  return meta;
}

interface ReviewLog {
  errors: string[];
  ambiguous: string[];
  slashHandled: string[];
  mergedDifferentMeaning: string[];
  fileStats: {
    file: string;
    lessonId: LessonId;
    linesWithPos: number;
    phraseLines: number;
    specialLines: number;
    generatedCards: number;
  }[];
}

function main() {
  const review: ReviewLog = {
    errors: [],
    ambiguous: [],
    slashHandled: [],
    mergedDifferentMeaning: [],
    fileStats: [],
  };

  const rawItems: VocabItem[] = [];
  const determinerTable: DeterminerRow[] = [];
  const pronounTable: PronounTableRow[] = [];

  for (const { lessonId, fileName } of FILES) {
    const fullPath = path.join(VOCAB_DIR, fileName);
    const content = fs.readFileSync(fullPath, 'utf8');
    const lines = content.split(/\r?\n/);

    let currentGroup = '';
    let linesWithPos = 0;
    let phraseLines = 0;
    let specialLines = 0;
    let generatedCards = 0;

    for (let i = 0; i < lines.length; i++) {
      const lineNo = i + 1;
      const line = lines[i].trim();
      if (!line) continue;
      if (i <= 1 && (/^TỪ VỰNG/i.test(line) || /^Ký hiệu:/i.test(line))) {
        continue;
      }

      if (isGroupHeader(line)) {
        currentGroup = cleanGroupName(line);
        continue;
      }

      // 1) Nhóm đặc biệt: TỪ HẠN ĐỊNH VÀ LƯỢNG TỪ trong vocab-noun.txt
      if (lessonId === 'noun' && currentGroup === 'TỪ HẠN ĐỊNH VÀ LƯỢNG TỪ') {
        specialLines++;
        const colonIdx = line.indexOf(':');
        if (colonIdx !== -1) {
          determinerTable.push({
            category: line.slice(0, colonIdx).trim(),
            items: line.slice(colonIdx + 1).trim(),
          });
        }
        continue;
      }

      // 2) Nhóm đặc biệt: ĐẠI TỪ NHÂN XƯNG, SỞ HỮU, PHẢN THÂN trong vocab-pronoun.txt
      if (lessonId === 'pronoun' && currentGroup === 'ĐẠI TỪ NHÂN XƯNG, SỞ HỮU, PHẢN THÂN') {
        specialLines++;
        // Dùng bảng đã ánh xạ tường minh 1 lần khi gặp dòng đầu tiên của nhóm này
        if (pronounTable.length === 0) {
          for (const entry of PRONOUN_FORMS_EXPLICIT) {
            pronounTable.push(entry.row);
            for (const f of entry.forms) {
              const id = `pronounform-${slugify(f.term)}-${slugify(f.role)}`;
              rawItems.push({
                id,
                term: f.term,
                pos: 'pron',
                meaningVi: f.meaningVi,
                group: currentGroup,
                type: 'pronounForm',
                aliases: [],
                note: f.note ? `Vai trò: ${f.role}. ${f.note}` : `Vai trò: ${f.role}`,
                related: [],
                lessonIds: ['pronoun'],
                sourceFile: fileName,
              });
              generatedCards++;
            }
          }
        }
        continue;
      }

      // Tách phần trái và phải theo dấu ":" đầu tiên
      const colonIdx = line.indexOf(':');
      if (colonIdx === -1) {
        review.errors.push(`${fileName}:${lineNo} — Không tìm thấy dấu ":" -> "${line}"`);
        continue;
      }

      const leftPart = line.slice(0, colonIdx).trim();
      const rightPart = line.slice(colonIdx + 1).trim();

      // Tách các đoạn ngăn cách bởi " – " (en-dash) ở phần bên phải
      const dashSegments = rightPart.split(/\s+–\s+/);
      const meaningRaw = dashSegments[0].trim();
      const meta = parseTrailingSegments(dashSegments.slice(1));

      // Kiểm tra xem leftPart có kết thúc bằng (pos) hay không
      // Các pos hợp lệ: n, v, adj, adv, prep, hoặc v/n, adj/adv...
      const posMatch = leftPart.match(/^(.*?)\s*\((n|v|adj|adv|prep|v\/n|n\/v|adj\/adv)\)\s*$/i);

      let termBase = leftPart;
      let pos = '';
      let type: VocabType = 'phrase';
      let collocation: string | undefined;

      if (posMatch) {
        linesWithPos++;
        termBase = posMatch[1].trim();
        pos = posMatch[2].toLowerCase();
        type = 'word';

        // Kiểm tra ngoặc phụ ở cuối termBase, ví dụ: "Available (for / to)" hoặc "Meet (a target)"
        const extraParenMatch = termBase.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
        if (extraParenMatch) {
          termBase = extraParenMatch[1].trim();
          collocation = extraParenMatch[2].trim();
        }
      } else if (
        lessonId === 'pronoun' &&
        (currentGroup === 'ĐẠI TỪ CHỈ ĐỊNH' || currentGroup === 'ĐẠI TỪ BẤT ĐỊNH')
      ) {
        // Nhóm đại từ chỉ định / bất định không ghi (pos) trong file gốc
        specialLines++;
        pos = 'pron';
        type = 'pronounForm';
      } else {
        phraseLines++;
        pos = 'phrase';
        type = 'phrase';
      }

      // Xử lý dấu "/" (A / B)
      if (termBase.includes('/')) {
        const termParts = termBase.split('/').map((s) => s.trim()).filter(Boolean);
        const meaningParts = meaningRaw.split('/').map((s) => s.trim()).filter(Boolean);

        // Trường hợp 1: Số vế nghĩa khớp số vế từ -> tách thành nhiều thẻ riêng
        if (termParts.length > 1 && termParts.length === meaningParts.length) {
          // Trường hợp đặc biệt trong vocab-pronoun: "Someone, somebody / something: ai đó / điều gì đó"
          const createdTerms: string[] = [];
          for (let k = 0; k < termParts.length; k++) {
            const subTerms = termParts[k].split(',').map((s) => s.trim()).filter(Boolean);
            const primary = normalizeTerm(subTerms[0]);
            const aliases = subTerms.slice(1).map(normalizeTerm);

            let meaningForCard = meaningParts[k];
            // Xử lý phần giải thích chung trong ngoặc ở cuối như "(số ít)", "(số nhiều)", "(dùng khi so sánh)"
            if (k === 0 && meaningParts.length > 1) {
              const lastPart = meaningParts[meaningParts.length - 1];
              const sharedParen = lastPart.match(/\s*(\([^)]+\))\s*$/);
              if (sharedParen && !meaningForCard.includes(sharedParen[1]) && (lessonId === 'pronoun')) {
                meaningForCard = `${meaningForCard} ${sharedParen[1]}`;
              }
            }
            if (termBase.toLowerCase() === 'two-day / three-hour' && k === 1 && !meaningForCard.startsWith('kéo dài')) {
              meaningForCard = `kéo dài ${meaningForCard}`;
            }

            rawItems.push({
              id: '',
              term: primary,
              pos,
              meaningVi: meaningForCard,
              group: currentGroup,
              type,
              aliases,
              ...(collocation ? { collocation } : {}),
              ...(meta.notes.length > 0 ? { note: meta.notes.join('; ') } : {}),
              ...(meta.uncountable ? { uncountable: true } : {}),
              ...(meta.isPerson ? { isPerson: true } : {}),
              ...(meta.pluralForm ? { pluralForm: meta.pluralForm } : {}),
              related: meta.related,
              lessonIds: [lessonId],
              sourceFile: fileName,
            });
            generatedCards++;
            createdTerms.push(aliases.length ? `${primary} (${aliases.join(', ')})` : primary);
          }
          review.slashHandled.push(
            `[TÁCH ${termParts.length} THẺ] ${fileName}:${lineNo} — "${leftPart}: ${meaningRaw}" → ${createdTerms.join(' | ')}`
          );
          continue;
        }

        // Trường hợp 2: Có 1 nghĩa chung -> gộp thành 1 thẻ, phần còn lại đưa vào aliases
        if (meaningParts.length === 1) {
          const primary = normalizeTerm(termParts[0]);
          const aliases = termParts.slice(1).map(normalizeTerm);
          rawItems.push({
            id: '',
            term: primary,
            pos,
            meaningVi: meaningRaw,
            group: currentGroup,
            type,
            aliases,
            ...(collocation ? { collocation } : {}),
            ...(meta.notes.length > 0 ? { note: meta.notes.join('; ') } : {}),
            ...(meta.uncountable ? { uncountable: true } : {}),
            ...(meta.isPerson ? { isPerson: true } : {}),
            ...(meta.pluralForm ? { pluralForm: meta.pluralForm } : {}),
            related: meta.related,
            lessonIds: [lessonId],
            sourceFile: fileName,
          });
          generatedCards++;
          review.slashHandled.push(
            `[GỘP ALIAS] ${fileName}:${lineNo} — "${leftPart}: ${meaningRaw}" → term="${primary}", aliases=[${aliases.join(', ')}]`
          );
          continue;
        }

        // Trường hợp 3: Số vế không khớp (ví dụ "Others: những cái / người khác" có "/" ở nghĩa nhưng không có "/" ở term — đã rơi ở trên; còn lại ghi review)
        review.ambiguous.push(
          `${fileName}:${lineNo} — Số vế "/" không khớp (${termParts.length} từ vs ${meaningParts.length} nghĩa): "${line}"`
        );
      }

      // Kiểm tra dấu phẩy ở đại từ bất định (nếu không có "/"), ví dụ "No one, nobody"
      const primary = normalizeTerm(termBase);
      rawItems.push({
        id: '',
        term: primary,
        pos,
        meaningVi: meaningRaw,
        group: currentGroup,
        type,
        aliases: [],
        ...(collocation ? { collocation } : {}),
        ...(meta.notes.length > 0 ? { note: meta.notes.join('; ') } : {}),
        ...(meta.uncountable ? { uncountable: true } : {}),
        ...(meta.isPerson ? { isPerson: true } : {}),
        ...(meta.pluralForm ? { pluralForm: meta.pluralForm } : {}),
        related: meta.related,
        lessonIds: [lessonId],
        sourceFile: fileName,
      });
      generatedCards++;
    }

    review.fileStats.push({
      file: fileName,
      lessonId,
      linesWithPos,
      phraseLines,
      specialLines,
      generatedCards,
    });
  }

  // Gộp các thẻ trùng nhau giữa các bài theo khóa (term + pos + role nếu là pronounForm)
  const mergedMap = new Map<string, VocabItem>();
  const seenMeaningsMap = new Map<string, string[]>();

  for (const item of rawItems) {
    const roleTag = item.type === 'pronounForm' && item.note?.includes('Vai trò:')
      ? `|${item.note}`
      : '';
    const key = `${item.term.toLowerCase()}|${item.pos.toLowerCase()}${roleTag}`;

    const existing = mergedMap.get(key);
    if (!existing) {
      const baseId = item.id || `${slugify(item.term)}-${slugify(item.pos)}`;
      mergedMap.set(key, { ...item, id: baseId });
      seenMeaningsMap.set(key, [item.meaningVi.toLowerCase()]);
      continue;
    }

    // Gộp lessonIds
    for (const lid of item.lessonIds) {
      if (!existing.lessonIds.includes(lid)) {
        existing.lessonIds.push(lid);
      }
    }

    // Gộp sourceFile
    if (!existing.sourceFile.includes(item.sourceFile)) {
      existing.sourceFile = `${existing.sourceFile}, ${item.sourceFile}`;
    }

    // Gộp aliases
    for (const al of item.aliases) {
      if (!existing.aliases.includes(al)) {
        existing.aliases.push(al);
      }
    }

    // Gộp collocation nếu khác
    if (item.collocation && item.collocation !== existing.collocation) {
      existing.collocation = existing.collocation
        ? `${existing.collocation} / ${item.collocation}`
        : item.collocation;
    }

    // Gộp meaningVi nếu khác nhau (tránh trùng lặp nguyên nghĩa đã có)
    const seenMeanings = seenMeaningsMap.get(key) ?? [];
    const incomingLower = item.meaningVi.toLowerCase();
    if (!seenMeanings.includes(incomingLower)) {
      review.mergedDifferentMeaning.push(
        `**${existing.term}** (${existing.pos}) [${existing.lessonIds.join(', ')}]: "${existing.meaningVi}" + "${item.meaningVi}"`
      );
      existing.meaningVi = `${existing.meaningVi} | ${item.meaningVi}`;
      seenMeanings.push(incomingLower);
      seenMeaningsMap.set(key, seenMeanings);
    }

    // Gộp metadata bổ sung
    if (item.uncountable) existing.uncountable = true;
    if (item.isPerson) existing.isPerson = true;
    if (item.pluralForm && !existing.pluralForm) existing.pluralForm = item.pluralForm;
    if (item.note) {
      if (!existing.note) {
        existing.note = item.note;
      } else if (!existing.note.includes(item.note)) {
        existing.note = `${existing.note}; ${item.note}`;
      }
    }
    for (const rel of item.related) {
      if (!existing.related.some((r) => r.term === rel.term && r.pos === rel.pos)) {
        existing.related.push(rel);
      }
    }
  }

  // Đảm bảo ID duy nhất tuyệt đối
  const finalVocab: VocabItem[] = [];
  const usedIds = new Set<string>();
  for (const item of mergedMap.values()) {
    let uniqueId = item.id;
    let suffix = 2;
    while (usedIds.has(uniqueId)) {
      uniqueId = `${item.id}-${suffix++}`;
    }
    usedIds.add(uniqueId);
    finalVocab.push({ ...item, id: uniqueId });
  }

  // Thống kê term khác nhau và term trùng nhiều bài
  const uniqueTerms = new Set(finalVocab.map((v) => v.term.toLowerCase()));
  const multiLessonItems = finalVocab.filter((v) => v.lessonIds.length > 1);

  const totalPosLines = review.fileStats.reduce((sum, s) => sum + s.linesWithPos, 0);

  fs.mkdirSync(OUT_DATA_DIR, { recursive: true });
  fs.mkdirSync(OUT_DOCS_DIR, { recursive: true });

  fs.writeFileSync(path.join(OUT_DATA_DIR, 'vocab.json'), JSON.stringify(finalVocab, null, 2), 'utf8');
  fs.writeFileSync(
    path.join(OUT_DATA_DIR, 'vocab-tables.json'),
    JSON.stringify({ determinerTable, pronounTable }, null, 2),
    'utf8'
  );

  // Xuất docs/vocab-review.md
  const md: string[] = [
    '# Báo cáo kiểm tra Parse Từ vựng (`scripts/parse-vocab.ts`)',
    '',
    '## 1. Thống kê đối chiếu số liệu',
    '',
    '| File | Bài | Dòng có `(pos)` | Dòng cụm từ (`phrase`) | Dòng bảng/đặc biệt | Số thẻ sinh ra trước gộp |',
    '| --- | --- | ---: | ---: | ---: | ---: |',
    ...review.fileStats.map(
      (s) => `| \`${s.file}\` | ${s.lessonId} | ${s.linesWithPos} | ${s.phraseLines} | ${s.specialLines} | ${s.generatedCards} |`
    ),
    '',
    `- **Tổng dòng có \`(pos)\`**: **${totalPosLines}** (đối chiếu tham khảo: ~625; noun 146, pronoun 112, adjective 203, adverb 164).`,
    `- **Tổng thẻ sau khi gộp trùng theo \`term + pos\`**: **${finalVocab.length}** thẻ.`,
    `- **Số \`term\` khác nhau (không phân biệt pos)**: **${uniqueTerms.size}** (đối chiếu tham khảo: ~483).`,
    `- **Số thẻ xuất hiện ở từ 2 bài trở lên**: **${multiLessonItems.length}** (đối chiếu tham khảo: ~106).`,
    `- **Số hàng bảng Từ hạn định & lượng từ (bài Danh từ)**: **${determinerTable.length}** hàng.`,
    `- **Số hàng bảng Đại từ 5 cột (bài Đại từ)**: **${pronounTable.length}** hàng.`,
    '',
    '## 2. Dòng parse lỗi',
    review.errors.length === 0 ? '- Không có dòng lỗi.' : review.errors.map((e) => `- ${e}`).join('\n'),
    '',
    '## 3. Dòng nghi vấn / cần kiểm tra thủ công',
    review.ambiguous.length === 0 ? '- Không có dòng nghi vấn.' : review.ambiguous.map((e) => `- ${e}`).join('\n'),
    '',
    '## 4. Term bị gộp do trùng bài mà có nghĩa khác nhau',
    review.mergedDifferentMeaning.length === 0
      ? '- Không có.'
      : review.mergedDifferentMeaning.map((e) => `- ${e}`).join('\n'),
    '',
    '## 5. Các dòng có dấu `/` đã tách thẻ hoặc gộp alias',
    ...review.slashHandled.map((e) => `- ${e}`),
    '',
  ];

  fs.writeFileSync(path.join(OUT_DOCS_DIR, 'vocab-review.md'), md.join('\n'), 'utf8');

  console.log('=== BÁO CÁO PARSE TỪ VỰNG ===');
  for (const s of review.fileStats) {
    console.log(
      `- ${s.file} (${s.lessonId}): ${s.linesWithPos} dòng có (pos), ${s.phraseLines} cụm từ, ${s.specialLines} đặc biệt -> ${s.generatedCards} thẻ`
    );
  }
  console.log(`Tổng dòng có (pos): ${totalPosLines}`);
  console.log(`Tổng thẻ sau gộp: ${finalVocab.length}`);
  console.log(`Số term khác nhau: ${uniqueTerms.size}`);
  console.log(`Số thẻ xuất hiện ở >1 bài: ${multiLessonItems.length}`);
  console.log(`Đã xuất: src/data/vocab.json, src/data/vocab-tables.json, docs/vocab-review.md`);
}

main();
