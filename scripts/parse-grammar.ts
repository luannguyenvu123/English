/**
 * Script parse file lý thuyết & bài tập gốc: english-learning-docs/docs/Grammar-source.md
 * Xuất ra:
 *  - src/data/lessons.json (4 bài học giữ nguyên nội dung gốc)
 *  - src/data/questions.json (110 câu hỏi trắc nghiệm)
 *  - docs/answers-to-review.md (bảng đáp án AI gợi ý + lý do để rà soát)
 *
 * Chạy: npm run parse:grammar
 */

import fs from 'node:fs';
import path from 'node:path';

type LessonId = 'noun' | 'pronoun' | 'adjective' | 'adverb';
type OptionKey = 'A' | 'B' | 'C' | 'D';

interface TableBlock {
  type: 'table';
  headers: string[];
  rows: string[][];
}

interface ParagraphBlock {
  type: 'paragraph';
  text: string;
}

interface BulletItem {
  text: string;
  translationVi?: string | null;
  children?: BulletItem[];
}

interface ListBlock {
  type: 'list';
  ordered: boolean;
  items: BulletItem[];
}

interface CalloutBlock {
  type: 'callout';
  label: string;
  text: string;
  items?: BulletItem[];
}

type TheoryBlock = TableBlock | ParagraphBlock | ListBlock | CalloutBlock;

interface LessonSubsection {
  id: string;
  title: string;
  blocks: TheoryBlock[];
}

interface LessonSection {
  id: string;
  title: string;
  blocks: TheoryBlock[];
  subsections: LessonSubsection[];
  quickCheckQuestionIds: string[];
}

interface Lesson {
  id: LessonId;
  order: number;
  title: string;
  englishTitle: string;
  summaryBlocks: TheoryBlock[];
  sections: LessonSection[];
  extraReferenceTables?: {
    title: string;
    description?: string;
    headers: string[];
    rows: string[][];
  }[];
  selfAssessmentNote?: string;
  passingScore?: number;
  totalExercises: number;
}

interface Question {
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

interface AnswerKeyEntry {
  answer: OptionKey;
  sectionId: string;
  explanationVi: string;
  uncertainNote?: string;
}

const ROOT = process.cwd();
const SOURCE_PATH = path.join(ROOT, 'english-learning-docs', 'docs', 'Grammar-source.md');
const VOCAB_TABLES_PATH = path.join(ROOT, 'src', 'data', 'vocab-tables.json');
const OUT_DATA_DIR = path.join(ROOT, 'src', 'data');
const OUT_DOCS_DIR = path.join(ROOT, 'docs');

// Bảng đáp án & giải thích ngắn tiếng Việt cho 110 câu hỏi (dựa đúng vào lý thuyết trong Grammar-source.md)
const ANSWER_KEYS: Record<string, AnswerKeyEntry> = {
  // === DANH TỪ (20 câu) ===
  'noun-1': {
    answer: 'C',
    sectionId: 'noun-3',
    explanationVi: 'Giữa cấu trúc "the ______ of" cần điền một danh từ → opening (sự khai trương).',
  },
  'noun-2': {
    answer: 'B',
    sectionId: 'noun-5',
    explanationVi: 'Sau "All" và làm chủ ngữ cho hành động đội mũ bảo hộ cần danh từ chỉ người số nhiều → visitors (khách tham quan).',
  },
  'noun-3': {
    answer: 'C',
    sectionId: 'noun-5',
    explanationVi: 'Sau tính từ sở hữu "your" và tân ngữ của "submit" (nộp) cần danh từ chỉ vật/sự việc → application (đơn đăng ký), không dùng người (applicant).',
  },
  'noun-4': {
    answer: 'A',
    sectionId: 'noun-4',
    explanationVi: 'Sau tính từ "extensive" cần danh từ; "experience" mang nghĩa kinh nghiệm là danh từ không đếm được nên không thêm -s → experience.',
  },
  'noun-5': {
    answer: 'C',
    sectionId: 'noun-2',
    explanationVi: 'Giữa "the ______ of" cần danh từ → productivity (năng suất, đuôi -ity).',
  },
  'noun-6': {
    answer: 'B',
    sectionId: 'noun-4',
    explanationVi: 'Sau lượng từ "many" phải dùng danh từ đếm được số nhiều → complaints.',
  },
  'noun-7': {
    answer: 'A',
    sectionId: 'noun-4',
    explanationVi: 'Sau tính từ "free" cần danh từ; "access" là danh từ không đếm được nên không có dạng số nhiều "accesses" → access.',
  },
  'noun-8': {
    answer: 'D',
    sectionId: 'noun-5',
    explanationVi: 'Tạo thành danh từ ghép "Customer satisfaction" (sự hài lòng của khách hàng) làm chủ ngữ → satisfaction.',
  },
  'noun-9': {
    answer: 'A',
    sectionId: 'noun-4',
    explanationVi: '"advice" (lời khuyên) là danh từ không đếm được, không bao giờ thêm -s ("advices" sai) → advice.',
  },
  'noun-10': {
    answer: 'A',
    sectionId: 'noun-4',
    explanationVi: 'Sau "Each" phải dùng danh từ đếm được số ít; nghĩa của câu cần người nhận email → participant (người tham gia).',
  },
  'noun-11': {
    answer: 'B',
    sectionId: 'noun-2',
    explanationVi: 'Giữa "The ______ of" cần danh từ; "renewal" là danh từ đuôi -al (sự gia hạn).',
  },
  'noun-12': {
    answer: 'C',
    sectionId: 'noun-5',
    explanationVi: 'Sau tính từ sở hữu + tính từ ("her strong") cần danh từ trừu tượng chỉ năng lực → leadership (năng lực lãnh đạo).',
  },
  'noun-13': {
    answer: 'B',
    sectionId: 'noun-3',
    explanationVi: 'Giữa "The ______ of" cần danh từ → location (vị trí, địa điểm).',
  },
  'noun-14': {
    answer: 'B',
    sectionId: 'noun-4',
    explanationVi: 'Cấu trúc "A number of + danh từ số nhiều + động từ số nhiều (have)" → candidates.',
  },
  'noun-15': {
    answer: 'A',
    sectionId: 'noun-4',
    explanationVi: '"equipment" (thiết bị) là danh từ không đếm được, không thêm -s → equipment.',
  },
  'noun-16': {
    answer: 'C',
    sectionId: 'noun-3',
    explanationVi: 'Sau mạo từ "a" và tính từ "sharp" cần danh từ → reduction (sự giảm).',
  },
  'noun-17': {
    answer: 'C',
    sectionId: 'noun-5',
    explanationVi: 'Cần danh từ chỉ sự việc/số lượng người tham dự (động từ "was" chia số ít) → attendance, không chọn người số ít "attendee" thiếu mạo từ hoặc sai nghĩa.',
  },
  'noun-18': {
    answer: 'B',
    sectionId: 'noun-2',
    explanationVi: 'Cần danh từ chỉ người trong cụm "sales representative" (nhân viên kinh doanh) — bẫy danh từ đuôi -ive.',
  },
  'noun-19': {
    answer: 'A',
    sectionId: 'noun-4',
    explanationVi: 'Sau "There is little" (lượng từ đi với danh từ không đếm được, động từ "is" số ít) → doubt.',
  },
  'noun-20': {
    answer: 'A',
    sectionId: 'noun-3',
    explanationVi: 'Sau tính từ sở hữu "your" cần danh từ → interest (sự quan tâm).',
  },

  // === ĐẠI TỪ (30 câu) ===
  'pronoun-1': {
    answer: 'A',
    sectionId: 'pronoun-1',
    explanationVi: 'Đứng trước động từ "cannot attend" làm chủ ngữ, thay cho "Ms. Park" → she.',
  },
  'pronoun-2': {
    answer: 'B',
    sectionId: 'pronoun-1',
    explanationVi: 'Đứng sau giới từ "to" cần đại từ tân ngữ → me.',
  },
  'pronoun-3': {
    answer: 'C',
    sectionId: 'pronoun-2',
    explanationVi: 'Đứng trước danh từ "bonuses" cần tính từ sở hữu (thay cho "The employees") → their.',
  },
  'pronoun-4': {
    answer: 'B',
    sectionId: 'pronoun-2',
    explanationVi: 'Đứng một mình cuối câu (thay cho "your umbrella") cần đại từ sở hữu → yours.',
  },
  'pronoun-5': {
    answer: 'D',
    sectionId: 'pronoun-3',
    explanationVi: 'Cụm "by + đại từ phản thân" = tự mình (chủ ngữ "Mr. Brown") → himself.',
  },
  'pronoun-6': {
    answer: 'B',
    sectionId: 'pronoun-2',
    explanationVi: 'Đứng trước cụm danh từ "third store", thay cho "The company" (số ít) → tính từ sở hữu "its" (không nhầm với "it\'s" = it is).',
  },
  'pronoun-7': {
    answer: 'C',
    sectionId: 'pronoun-4',
    explanationVi: 'Cấu trúc cố định "Those who..." = những người mà... (không dùng They/Them who) → Those.',
  },
  'pronoun-8': {
    answer: 'B',
    sectionId: 'pronoun-5',
    explanationVi: 'Đại từ bất định "Everyone" luôn đi với động từ chia số ít → needs.',
  },
  'pronoun-9': {
    answer: 'A',
    sectionId: 'pronoun-1',
    explanationVi: 'Đứng trước động từ "will present" làm chủ ngữ cùng với Mr. Tanaka → I.',
  },
  'pronoun-10': {
    answer: 'B',
    sectionId: 'pronoun-1',
    explanationVi: 'Đứng sau ngoại động từ "asked" làm tân ngữ → us.',
  },
  'pronoun-11': {
    answer: 'B',
    sectionId: 'pronoun-4',
    explanationVi: 'Thay thế cho danh từ số nhiều "prices" trong cấu trúc so sánh "______ of" → those.',
  },
  'pronoun-12': {
    answer: 'A',
    sectionId: 'pronoun-4',
    explanationVi: 'Thay thế cho danh từ không đếm được/số ít "quality" trong cấu trúc so sánh "______ of" → that.',
  },
  'pronoun-13': {
    answer: 'C',
    sectionId: 'pronoun-5',
    explanationVi: 'Có 2 máy in: một máy là "One", máy còn lại trong 2 cái dùng "the other" → the other.',
  },
  'pronoun-14': {
    answer: 'A',
    sectionId: 'pronoun-5',
    explanationVi: 'Trước danh từ số ít "one" (phòng) với nghĩa "một cái khác" → another.',
  },
  'pronoun-15': {
    answer: 'C',
    sectionId: 'pronoun-5',
    explanationVi: 'Đứng một mình làm chủ ngữ cho động từ số nhiều "prefer" (những người khác nói chung) → others.',
  },
  'pronoun-16': {
    answer: 'B',
    sectionId: 'pronoun-5',
    explanationVi: 'Câu phủ định ("didn\'t receive") dùng nhóm any- → anything.',
  },
  'pronoun-17': {
    answer: 'B',
    sectionId: 'pronoun-5',
    explanationVi: 'Động từ ở dạng khẳng định ("has signed up") nhưng mang nghĩa phủ định ("chưa ai đăng ký nên có thể hủy") → Nobody.',
    uncertainNote: 'Câu có từ "yet" ở cuối thường dùng với phủ định hoặc Nobody/No one ở chủ ngữ — nên kiểm tra lại để đảm bảo học viên hiểu rõ.',
  },
  'pronoun-18': {
    answer: 'A',
    sectionId: 'pronoun-5',
    explanationVi: 'Hai công ty làm việc "với lẫn nhau" → each other.',
  },
  'pronoun-19': {
    answer: 'D',
    sectionId: 'pronoun-3',
    explanationVi: 'Chủ ngữ (Ms. Garcia) và tân ngữ là cùng một người → đại từ phản thân "herself".',
  },
  'pronoun-20': {
    answer: 'D',
    sectionId: 'pronoun-3',
    explanationVi: 'Dùng để nhấn mạnh "chính giám đốc" sẽ phát biểu → himself.',
  },
  'pronoun-21': {
    answer: 'C',
    sectionId: 'pronoun-2',
    explanationVi: 'Đứng trước danh từ "passwords", thay cho "Customers" → tính từ sở hữu "their".',
  },
  'pronoun-22': {
    answer: 'B',
    sectionId: 'pronoun-2',
    explanationVi: 'Đứng trước danh từ "price", thay cho "The new software" → tính từ sở hữu "its".',
  },
  'pronoun-23': {
    answer: 'B',
    sectionId: 'pronoun-1',
    explanationVi: 'Đứng sau động từ "contact" làm tân ngữ → us.',
  },
  'pronoun-24': {
    answer: 'C',
    sectionId: 'pronoun-2',
    explanationVi: 'Đứng một mình làm chủ ngữ, thay cho "his presentation" → đại từ sở hữu "his".',
  },
  'pronoun-25': {
    answer: 'C',
    sectionId: 'pronoun-2',
    explanationVi: 'Đứng trước danh từ "assistant", thay cho "Mr. Kim" → tính từ sở hữu "his".',
  },
  'pronoun-26': {
    answer: 'C',
    sectionId: 'pronoun-4',
    explanationVi: 'Thay cho danh từ số nhiều "chairs" ở văn phòng cũ → those.',
  },
  'pronoun-27': {
    answer: 'A',
    sectionId: 'pronoun-5',
    explanationVi: 'Câu khẳng định mang nghĩa "mọi người đều đọc hướng dẫn", đi với động từ số ít "reads" → everyone.',
  },
  'pronoun-28': {
    answer: 'D',
    sectionId: 'pronoun-3',
    explanationVi: 'Cụm "by + đại từ phản thân" (tự mình); "The staff" chỉ tập thể nhiều người và câu dùng "by themselves" → themselves.',
  },
  'pronoun-29': {
    answer: 'B',
    sectionId: 'pronoun-1',
    explanationVi: 'Sau giới từ "Between" phải dùng đại từ tân ngữ ("Between you and me") → me.',
  },
  'pronoun-30': {
    answer: 'B',
    sectionId: 'pronoun-2',
    explanationVi: 'Đứng trước danh từ "laptop", thay cho "Ms. Chen" → tính từ sở hữu "her".',
  },

  // === TÍNH TỪ (30 câu) ===
  'adjective-1': {
    answer: 'B',
    sectionId: 'adjective-5',
    explanationVi: 'Trước danh từ "candidates" cần tính từ mang nghĩa "đủ năng lực" (phân từ -ed dùng như tính từ) → qualified.',
  },
  'adjective-2': {
    answer: 'C',
    sectionId: 'adjective-3',
    explanationVi: 'Sau động từ "is" và trạng từ mức độ "very" cần tính từ → reliable.',
  },
  'adjective-3': {
    answer: 'B',
    sectionId: 'adjective-3',
    explanationVi: 'Giữa mạo từ "an" và danh từ "presentation" cần tính từ → impressive.',
  },
  'adjective-4': {
    answer: 'A',
    sectionId: 'adjective-3',
    explanationVi: 'Sau động từ nối (linking verb) "remain" cần tính từ → attentive.',
  },
  'adjective-5': {
    answer: 'B',
    sectionId: 'adjective-2',
    explanationVi: 'Đứng trước danh từ "rooms" để bổ nghĩa cho danh từ → comfortable.',
  },
  'adjective-6': {
    answer: 'D',
    sectionId: 'adjective-5',
    explanationVi: 'Chỉ cảm xúc của người ("Customers") và đi với giới từ "with" → satisfied (đuôi -ed).',
  },
  'adjective-7': {
    answer: 'C',
    sectionId: 'adjective-5',
    explanationVi: 'Chủ ngữ là vật/sự việc ("The results") gây ra cảm xúc → surprising (đuôi -ing).',
  },
  'adjective-8': {
    answer: 'A',
    sectionId: 'adjective-3',
    explanationVi: 'Cấu trúc "keep + tân ngữ + tính từ" → confidential (bảo mật).',
  },
  'adjective-9': {
    answer: 'B',
    sectionId: 'adjective-5',
    explanationVi: 'Có dấu hiệu so sánh hơn "than" và tính từ ngắn "light" → lighter.',
  },
  'adjective-10': {
    answer: 'C',
    sectionId: 'adjective-5',
    explanationVi: 'Có "the" và phạm vi "in the company\'s history" → so sánh nhất với tính từ dài "successful" → most successful.',
  },
  'adjective-11': {
    answer: 'A',
    sectionId: 'adjective-5',
    explanationVi: 'Cụm tính từ đi với giới từ cố định: "be responsible for" (chịu trách nhiệm về) → responsible.',
  },
  'adjective-12': {
    answer: 'A',
    sectionId: 'adjective-3',
    explanationVi: 'Sau "is" chỉ trạng thái "mở cửa" dùng tính từ → open.',
  },
  'adjective-13': {
    answer: 'B',
    sectionId: 'adjective-3',
    explanationVi: 'Cấu trúc "find + tân ngữ + (extremely) + tính từ" → useful.',
  },
  'adjective-14': {
    answer: 'C',
    sectionId: 'adjective-3',
    explanationVi: 'Giữa "a" và danh từ "decision" cần tính từ → wise.',
  },
  'adjective-15': {
    answer: 'C',
    sectionId: 'adjective-5',
    explanationVi: 'Trước danh từ "members" cần tính từ phân từ -ed mang nghĩa bị động ("đã đăng ký") → registered.',
  },
  'adjective-16': {
    answer: 'A',
    sectionId: 'adjective-3',
    explanationVi: 'Giữa "a" và danh từ "range" cần tính từ → wide (a wide range of: nhiều loại đa dạng).',
  },
  'adjective-17': {
    answer: 'B',
    sectionId: 'adjective-3',
    explanationVi: 'Sau động từ nối "became" và đi với giới từ "with" → familiar (familiar with: quen thuộc với).',
  },
  'adjective-18': {
    answer: 'C',
    sectionId: 'adjective-4',
    explanationVi: 'Sau "are always" cần tính từ; "friendly" có đuôi -ly nhưng là tính từ (thân thiện) → friendly.',
  },
  'adjective-19': {
    answer: 'A',
    sectionId: 'adjective-2',
    explanationVi: 'Trước danh từ "weather" (không có "the" hay "than") cần tính từ gốc → bad.',
  },
  'adjective-20': {
    answer: 'A',
    sectionId: 'adjective-4',
    explanationVi: 'Giữa "a" và danh từ "effect" cần tính từ → significant (đuôi -ant).',
  },
  'adjective-21': {
    answer: 'A',
    sectionId: 'adjective-5',
    explanationVi: 'Cấu trúc so sánh bằng "as + adj + as" giữ nguyên tính từ → cheap.',
  },
  'adjective-22': {
    answer: 'B',
    sectionId: 'adjective-3',
    explanationVi: 'Sau đại từ bất định "someone" dùng tính từ, và cụm cố định "capable of" → capable.',
  },
  'adjective-23': {
    answer: 'B',
    sectionId: 'adjective-2',
    explanationVi: 'Đứng trước danh từ không đếm được "information" cần tính từ → valuable.',
  },
  'adjective-24': {
    answer: 'A',
    sectionId: 'adjective-4',
    explanationVi: 'Sau động từ "is" cần tính từ → mandatory (đuôi -ory, bắt buộc).',
  },
  'adjective-25': {
    answer: 'C',
    sectionId: 'adjective-5',
    explanationVi: 'Sau "are" và đi với giới từ "for" → eligible (be eligible for: đủ điều kiện).',
  },
  'adjective-26': {
    answer: 'D',
    sectionId: 'adjective-5',
    explanationVi: 'Trước danh từ "increase" cần tính từ mang nghĩa "đáng kể" → considerable (phân biệt với "considerate": chu đáo).',
    uncertainNote: 'Cặp dễ nhầm considerable / considerate (mục 5.6 bài Tính từ).',
  },
  'adjective-27': {
    answer: 'B',
    sectionId: 'adjective-5',
    explanationVi: 'Sau "is very" cần tính từ mang nghĩa "tiết kiệm" (vì tốn ít nhiên liệu hơn) → economical (phân biệt với "economic": thuộc kinh tế).',
    uncertainNote: 'Cặp dễ nhầm economical / economic (mục 5.6 bài Tính từ).',
  },
  'adjective-28': {
    answer: 'D',
    sectionId: 'adjective-5',
    explanationVi: 'Bổ nghĩa cho động từ thường "worked" (làm việc như thế nào?) nên phải dùng trạng từ → efficiently.',
  },
  'adjective-29': {
    answer: 'D',
    sectionId: 'adjective-5',
    explanationVi: 'Trước danh từ "version" cần tính từ phân từ -ed mang nghĩa bị động ("đã được sửa đổi") → revised.',
  },
  'adjective-30': {
    answer: 'A',
    sectionId: 'adjective-3',
    explanationVi: 'Sau "is too" cần tính từ nguyên mẫu (không so sánh) → small.',
  },

  // === TRẠNG TỪ - PHẦN A (10 câu) ===
  'adverb-1': {
    answer: 'B',
    sectionId: 'adverb-1-4',
    explanationVi: 'Đứng trước động từ thường "checked" để bổ nghĩa cách thức kiểm tra → trạng từ "carefully".',
  },
  'adverb-2': {
    answer: 'C',
    sectionId: 'adverb-1-4',
    explanationVi: 'Đứng trước tính từ "easy" để chỉ mức độ → trạng từ "extremely".',
  },
  'adverb-3': {
    answer: 'B',
    sectionId: 'adverb-1-4',
    explanationVi: 'Đứng giữa trợ động từ "has" và động từ chính "opened" → trạng từ "recently".',
  },
  'adverb-4': {
    answer: 'C',
    sectionId: 'adverb-1-4',
    explanationVi: 'Đứng sau động từ thường + tân ngữ ("speaks English") và sau "very" → trạng từ "fluently".',
  },
  'adverb-5': {
    answer: 'C',
    sectionId: 'adverb-1-4',
    explanationVi: 'Đứng đầu câu trước dấu phẩy để bổ nghĩa cho cả câu → trạng từ "Fortunately".',
  },
  'adverb-6': {
    answer: 'A',
    sectionId: 'adverb-1-3',
    explanationVi: 'Bổ nghĩa cho động từ "worked" với nghĩa "chăm chỉ" → trạng từ "hard" (tránh bẫy "hardly" = hầu như không).',
    uncertainNote: 'Bẫy nghĩa hard (chăm chỉ) ≠ hardly (hầu như không) ở mục 1.3b.',
  },
  'adverb-7': {
    answer: 'B',
    sectionId: 'adverb-1-3',
    explanationVi: 'Bổ nghĩa cho động từ "did" sau "very" → trạng từ bất quy tắc của "good" là "well".',
  },
  'adverb-8': {
    answer: 'B',
    sectionId: 'adverb-1-4',
    explanationVi: 'Đứng giữa "is" và V3 "cleaned" trong câu bị động → trạng từ "regularly".',
  },
  'adverb-9': {
    answer: 'B',
    sectionId: 'adverb-1-4',
    explanationVi: 'Đứng giữa "is" và V-ing "working" → trạng từ "currently".',
  },
  'adverb-10': {
    answer: 'C',
    sectionId: 'adverb-1-1',
    explanationVi: 'Bổ nghĩa cho động từ "works" (cần trạng từ) và có dấu hiệu so sánh hơn "than" → "more quickly".',
    uncertainNote: 'Kết hợp kiến thức trạng từ bổ nghĩa cho động từ + cấu trúc so sánh hơn (... than).',
  },

  // === TRẠNG TỪ - PHẦN B: TỔNG HỢP 4 LOẠI TỪ (câu 11-30) ===
  'adverb-11': {
    answer: 'B',
    sectionId: 'adverb-1-7',
    explanationVi: 'Giữa "The ______ of" cần danh từ → introduction.',
  },
  'adverb-12': {
    answer: 'C',
    sectionId: 'adverb-1-7',
    explanationVi: 'Sau giới từ "to" cần đại từ tân ngữ → me.',
  },
  'adverb-13': {
    answer: 'B',
    sectionId: 'adverb-1-7',
    explanationVi: 'Sau động từ to be "were" và "very" cần tính từ → helpful.',
  },
  'adverb-14': {
    answer: 'C',
    sectionId: 'adverb-1-7',
    explanationVi: 'Câu đã đủ S + V + O ("read the instructions"), chỗ trống bổ nghĩa cách thức cho động từ "read" → trạng từ "carefully".',
  },
  'adverb-15': {
    answer: 'C',
    sectionId: 'adverb-1-7',
    explanationVi: 'Đứng trước danh từ "assistant" cần tính từ sở hữu → his.',
  },
  'adverb-16': {
    answer: 'B',
    sectionId: 'adverb-1-7',
    explanationVi: 'Sau "many" cần danh từ đếm được số nhiều → complaints.',
  },
  'adverb-17': {
    answer: 'A',
    sectionId: 'adverb-1-7',
    explanationVi: 'Đứng trước danh từ "prices" để bổ nghĩa cho danh từ → tính từ "special".',
  },
  'adverb-18': {
    answer: 'B',
    sectionId: 'adverb-1-7',
    explanationVi: 'Sau "are always" cần tính từ; "friendly" là tính từ đuôi -ly → friendly.',
  },
  'adverb-19': {
    answer: 'C',
    sectionId: 'adverb-1-7',
    explanationVi: 'Đứng một mình sau "is" (thay cho "your laptop") cần đại từ sở hữu → yours.',
  },
  'adverb-20': {
    answer: 'B',
    sectionId: 'adverb-1-7',
    explanationVi: 'Bổ nghĩa cho động từ "has increased" → trạng từ "significantly".',
  },
  'adverb-21': {
    answer: 'C',
    sectionId: 'adverb-1-7',
    explanationVi: 'Sau "All" và đối chiếu với "their ID cards" → danh từ chỉ người số nhiều "employees".',
  },
  'adverb-22': {
    answer: 'B',
    sectionId: 'adverb-1-7',
    explanationVi: 'Cuối câu đã đủ thành phần, dùng đại từ phản thân để nhấn mạnh "chính cô ấy đã tự viết" → herself.',
    uncertainNote: 'Dùng đại từ phản thân nhấn mạnh ở cuối câu (không có giới từ "by" đứng trước).',
  },
  'adverb-23': {
    answer: 'A',
    sectionId: 'adverb-1-7',
    explanationVi: 'Cấu trúc "make + tân ngữ (our work) + (more) + tính từ" → efficient.',
  },
  'adverb-24': {
    answer: 'B',
    sectionId: 'adverb-1-7',
    explanationVi: 'Giữa "the ______ of" (sau "because of") cần danh từ → absence (sự vắng mặt).',
  },
  'adverb-25': {
    answer: 'A',
    sectionId: 'adverb-1-7',
    explanationVi: 'Đứng trước động từ "cannot attend" làm chủ ngữ, thay cho "Ms. Mai" → she.',
  },
  'adverb-26': {
    answer: 'B',
    sectionId: 'adverb-1-7',
    explanationVi: 'Đứng trước tính từ "surprising" để bổ nghĩa cho tính từ → trạng từ "totally".',
  },
  'adverb-27': {
    answer: 'A',
    sectionId: 'adverb-1-7',
    explanationVi: 'Giữa "a" và danh từ "answer" cần tính từ → quick.',
  },
  'adverb-28': {
    answer: 'A',
    sectionId: 'adverb-1-7',
    explanationVi: 'Sau tính từ sở hữu "your" cần danh từ → interest.',
  },
  'adverb-29': {
    answer: 'C',
    sectionId: 'adverb-1-7',
    explanationVi: 'Đứng trước động từ thường "agreed" để bổ nghĩa cách thức → trạng từ "happily".',
  },
  'adverb-30': {
    answer: 'C',
    sectionId: 'adverb-1-7',
    explanationVi: 'Đứng giữa "was" và V3 "organized" trong câu bị động → trạng từ "successfully".',
  },
};

function cleanMarkdownEscapes(text: string): string {
  return text
    .replace(/(?:\\-){2,}-*/g, '______')
    .replace(/\\---+/g, '______')
    .replace(/------+/g, '______')
    .replace(/\\'/g, "'")
    .replace(/\\"/g, '"')
    .replace(/\\#/g, '#')
    .replace(/\\\(/g, '(')
    .replace(/\\\)/g, ')')
    .replace(/\\_/g, '_')
    .replace(/\\\./g, '.')
    .replace(/\\>/g, '>')
    .replace(/\\(?=\s|$)/g, ' ')
    .replace(/\*\*([^*]+?)\s+\*\*/g, '**$1** ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanCellText(raw: string): string {
  return raw
    .replace(/\\'/g, "'")
    .replace(/\\"/g, '"')
    .replace(/\\#/g, '#')
    .replace(/\\\(/g, '(')
    .replace(/\\\)/g, ')')
    .replace(/\\_/g, '_')
    .replace(/\\\./g, '.')
    .replace(/(?:\\-){2,}-*/g, '______')
    .replace(/\\---+/g, '______')
    .replace(/------+/g, '______')
    .replace(/\\\s*\n/g, '\n')
    .replace(/\\(?=\s|$)/g, '')
    .replace(/\n+/g, '\n')
    .trim();
}

function isDashedRuleLine(line: string): boolean {
  const t = line.trim();
  return /^-{10,}$/.test(t) || (/^[- ]{10,}$/.test(t) && t.includes('--'));
}

/**
 * Parse bảng Pandoc dạng:
 *   -----------  -----------
 *   **Col1**     **Col2**
 *   -----        -----
 *   val1         val2
 *   -----------  -----------
 */
function parsePandocTable(lines: string[], startIndex: number): { block: TableBlock; nextIndex: number } {
  let i = startIndex + 1; // bỏ dòng gạch đầu tiên
  const colLine = lines[i] ?? '';
  // Tìm dòng gạch ngăn cách header và body (những cụm --- ---)
  let separatorIdx = -1;
  for (let j = i; j < Math.min(i + 8, lines.length); j++) {
    const trimmed = lines[j].trim();
    if (/^-{2,}(\s+-{2,})+$/.test(trimmed)) {
      separatorIdx = j;
      break;
    }
  }

  // Nếu không tìm thấy separator nhiều cột thì dùng fallback
  if (separatorIdx === -1) {
    return {
      block: { type: 'table', headers: [colLine.trim()], rows: [] },
      nextIndex: startIndex + 1,
    };
  }

  // Xác định ranh giới cột dựa vào dòng separatorIdx
  const sepLine = lines[separatorIdx];
  const indentOffset = sepLine.search(/\S/);
  const colRanges: { start: number; end: number }[] = [];
  const regex = /-+/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(sepLine)) !== null) {
    colRanges.push({
      start: match.index,
      end: match.index + match[0].length,
    });
  }

  const sliceRow = (line: string): string[] => {
    return colRanges.map((col, idx) => {
      const start = idx === 0 ? Math.min(col.start, indentOffset) : col.start;
      const end = idx === colRanges.length - 1 ? line.length : colRanges[idx + 1].start;
      return line.slice(start, end).trim();
    });
  };

  // Ghép các dòng header (từ i đến separatorIdx - 1)
  const headerAcc = colRanges.map(() => [] as string[]);
  for (let h = i; h < separatorIdx; h++) {
    const cells = sliceRow(lines[h]);
    cells.forEach((c, idx) => {
      if (c) headerAcc[idx].push(c);
    });
  }
  const headers = headerAcc.map((parts) =>
    cleanMarkdownEscapes(parts.join(' ').replace(/\*\*/g, ''))
  );

  // Đọc body cho đến dòng gạch đóng bảng
  const rows: string[][] = [];
  let rowAcc = colRanges.map(() => [] as string[]);
  let hasAcc = false;

  i = separatorIdx + 1;
  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();
    if (isDashedRuleLine(rawLine)) {
      if (hasAcc) {
        rows.push(rowAcc.map((parts) => cleanCellText(parts.join(' '))));
      }
      i++;
      break;
    }

    if (trimmed === '') {
      if (hasAcc) {
        rows.push(rowAcc.map((parts) => cleanCellText(parts.join(' '))));
        rowAcc = colRanges.map(() => [] as string[]);
        hasAcc = false;
      }
      i++;
      continue;
    }

    const cells = sliceRow(rawLine);
    cells.forEach((c, idx) => {
      if (c) {
        // Nếu dòng trước kết thúc bằng '\', giữ dấu xuống dòng
        const prev = rowAcc[idx];
        if (prev.length > 0 && prev[prev.length - 1].endsWith('\\')) {
          prev[prev.length - 1] = prev[prev.length - 1].slice(0, -1) + '\n' + c;
        } else {
          prev.push(c);
        }
        hasAcc = true;
      }
    });
    i++;
  }

  return {
    block: { type: 'table', headers, rows },
    nextIndex: i,
  };
}

/**
 * Parse chuỗi các dòng lý thuyết (đoạn văn, danh sách, bảng, ghi chú) thành TheoryBlock[]
 */
function parseTheoryBlocks(rawLines: string[]): TheoryBlock[] {
  const blocks: TheoryBlock[] = [];
  let i = 0;

  while (i < rawLines.length) {
    const line = rawLines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // 1. Bảng Pandoc
    if (isDashedRuleLine(line)) {
      const { block, nextIndex } = parsePandocTable(rawLines, i);
      blocks.push(block);
      i = nextIndex;
      continue;
    }

    // 2. Danh sách gạch đầu dòng (-) hoặc số (1.)
    const bulletMatch = line.match(/^-\s+(.*)$/);
    const orderedMatch = line.match(/^(\d+)\.\s+(.*)$/);
    if (bulletMatch || orderedMatch) {
      const ordered = Boolean(orderedMatch);
      const items: BulletItem[] = [];

      while (i < rawLines.length) {
        const cur = rawLines[i];
        const curTrim = cur.trim();
        if (!curTrim) {
          // Xem tiếp sau dòng trống có còn item cùng danh sách không
          let lookahead = i + 1;
          while (lookahead < rawLines.length && !rawLines[lookahead].trim()) lookahead++;
          const nextLine = rawLines[lookahead] ?? '';
          const continuesList = ordered
            ? /^\d+\.\s+/.test(nextLine)
            : /^-\s+/.test(nextLine) || /^\s{4,}-\s+/.test(nextLine);
          if (continuesList) {
            i++;
            continue;
          }
          break;
        }

        const topMatch = ordered
          ? cur.match(/^\d+\.\s+(.*)$/)
          : cur.match(/^-\s+(.*)$/);
        if (topMatch) {
          const textParts: string[] = [topMatch[1]];
          i++;
          // Gom các dòng tiếp nối hoặc sub-bullet của item hiện tại
          const children: BulletItem[] = [];
          let translationVi: string | null = null;

          while (i < rawLines.length) {
            const sub = rawLines[i];
            const subTrim = sub.trim();
            if (!subTrim) {
              // Kiểm tra xem có phải sub-bullet hoặc dòng tiếp nối sau dòng trống
              let la = i + 1;
              while (la < rawLines.length && !rawLines[la].trim()) la++;
              const afterBlank = rawLines[la] ?? '';
              if (/^\s{4,}/.test(afterBlank) && !/^\s{4,}-\s+/.test(afterBlank) && !isDashedRuleLine(afterBlank)) {
                i++;
                continue;
              }
              if (/^\s{4,}-\s+/.test(afterBlank)) {
                i++;
                continue;
              }
              break;
            }
            if (isDashedRuleLine(sub)) break;

            // Sub-bullet "    -   ..."
            const subBullet = sub.match(/^\s{2,}-\s+(.*)$/);
            if (subBullet) {
              const subParts = [subBullet[1]];
              i++;
              while (i < rawLines.length) {
                const subCont = rawLines[i];
                if (!subCont.trim()) break;
                if (/^\s{2,}-\s+/.test(subCont) || /^-\s+/.test(subCont)) break;
                if (/^\s{6,}/.test(subCont)) {
                  subParts.push(subCont.trim());
                  i++;
                } else {
                  break;
                }
              }
              const joinedSub = cleanMarkdownEscapes(subParts.join(' '));
              if (joinedSub.startsWith('→')) {
                translationVi = joinedSub.replace(/^→\s*/, '').trim();
              } else {
                const arrowSplit = joinedSub.split(/\s*→\s*/);
                if (arrowSplit.length === 2 && !joinedSub.includes('ví dụ')) {
                  children.push({
                    text: arrowSplit[0].trim(),
                    translationVi: arrowSplit[1].trim(),
                  });
                } else {
                  children.push({ text: joinedSub });
                }
              }
              continue;
            }

            // Dòng tiếp nối thụt lề
            if (/^\s{2,}\S/.test(sub)) {
              textParts.push(subTrim);
              i++;
              continue;
            }
            break;
          }

          const fullText = cleanMarkdownEscapes(textParts.join(' '));
          // Tách phần dịch "→ ..." nếu nằm chung ở cuối
          const arrowIdx = fullText.indexOf(' → ');
          let itemText = fullText;
          if (arrowIdx !== -1 && !translationVi) {
            // Cẩn thận với mũi tên trong "report → two reports" (không tách nếu có từ tiếng Anh ngay sau)
            const afterArrow = fullText.slice(arrowIdx + 3).trim();
            if (!/^[a-zA-Z]/.test(afterArrow) || /^[a-z]+:/.test(afterArrow)) {
              itemText = fullText.slice(0, arrowIdx).trim();
              translationVi = afterArrow;
            }
          }

          items.push({
            text: itemText,
            ...(translationVi ? { translationVi } : {}),
            ...(children.length > 0 ? { children } : {}),
          });
          continue;
        }
        break;
      }

      if (items.length > 0) {
        blocks.push({ type: 'list', ordered, items });
        continue;
      }
    }

    // 3. Đoạn văn hoặc Callout (**Lưu ý**, **Mẹo**, **Điểm then chốt**...)
    const paraLines: string[] = [trimmed];
    i++;
    while (i < rawLines.length) {
      const next = rawLines[i];
      const nextTrim = next.trim();
      if (!nextTrim) break;
      if (isDashedRuleLine(next) || /^-\s+/.test(next) || /^\d+\.\s+/.test(next)) break;
      paraLines.push(nextTrim);
      i++;
    }

    const joinedPara = cleanMarkdownEscapes(paraLines.join(' '));
    const calloutMatch = joinedPara.match(
      /^\*\*(Lưu ý[^*:]*|Mẹo[^*:]*|Điểm then chốt|Cách tự đánh giá|Ghi chú|Cẩn thận[^*:]*)\s*:?\*\*:?\s*(.*)$/i
    );
    if (calloutMatch) {
      blocks.push({
        type: 'callout',
        label: calloutMatch[1].replace(/:$/, '').trim(),
        text: calloutMatch[2].trim(),
      });
    } else {
      blocks.push({
        type: 'paragraph',
        text: joinedPara,
      });
    }
  }

  return blocks;
}

/**
 * Parse câu hỏi dạng đánh số (hỗ trợ cả inline lẫn sub-bullet như bài Tính từ)
 */
function parseNumberedQuestions(
  rawLines: string[],
  lessonId: LessonId,
  part?: 'A' | 'B'
): Question[] {
  const questions: Question[] = [];
  // Gom từng câu theo đầu dòng ^\d+\.\s+
  const chunks: { num: number; lines: string[] }[] = [];
  let current: { num: number; lines: string[] } | null = null;

  for (const line of rawLines) {
    const m = line.match(/^(\d+)\.\s+(.*)$/);
    if (m) {
      if (current) chunks.push(current);
      current = { num: Number(m[1]), lines: [m[2]] };
    } else if (current) {
      current.lines.push(line);
    }
  }
  if (current) chunks.push(current);

  for (const ch of chunks) {
    const joined = ch.lines
      .map((l) => l.replace(/^\s*-\s+/, ' ').trim())
      .filter(Boolean)
      .join(' ');
    const cleaned = cleanMarkdownEscapes(joined);

    // Tách phần dịch sau "→"
    let beforeArrow = cleaned;
    let translationVi: string | null = null;
    const arrowIdx = cleaned.indexOf('→');
    if (arrowIdx !== -1) {
      beforeArrow = cleaned.slice(0, arrowIdx).trim();
      translationVi = cleaned.slice(arrowIdx + 1).trim();
    }

    // Tách stem và (A) ... (B) ... (C) ... (D) ...
    const optMatch = beforeArrow.match(
      /^(.*?)\s*\(A\)\s*(.*?)\s*\(B\)\s*(.*?)\s*\(C\)\s*(.*?)\s*\(D\)\s*(.*?)$/
    );
    if (!optMatch) {
      throw new Error(`Không parse được câu hỏi ${lessonId} #${ch.num}: "${beforeArrow}"`);
    }

    const qId = `${lessonId}-${ch.num}`;
    const keyInfo = ANSWER_KEYS[qId];
    if (!keyInfo) {
      throw new Error(`Thiếu answer key cho câu ${qId}`);
    }

    questions.push({
      id: qId,
      lessonId,
      sectionId: keyInfo.sectionId,
      ...(part ? { part } : {}),
      numberInSource: ch.num,
      stem: optMatch[1].trim(),
      options: {
        A: optMatch[2].trim(),
        B: optMatch[3].trim(),
        C: optMatch[4].trim(),
        D: optMatch[5].trim(),
      },
      answer: keyInfo.answer,
      explanationVi: keyInfo.explanationVi,
      translationVi,
      answerStatus: 'ai-generated',
    });
  }

  return questions;
}

/**
 * Parse câu hỏi dạng bảng Pandoc (Trạng từ Phần A và Phần B)
 */
function parseTableQuestions(
  rawLines: string[],
  lessonId: LessonId,
  part: 'A' | 'B'
): Question[] {
  const tableStart = rawLines.findIndex((l) => isDashedRuleLine(l));
  if (tableStart === -1) {
    throw new Error(`Không tìm thấy bảng câu hỏi ${lessonId} Phần ${part}`);
  }
  const { block } = parsePandocTable(rawLines, tableStart);
  const questions: Question[] = [];

  for (const row of block.rows) {
    const num = Number(row[0].trim());
    const stem = cleanMarkdownEscapes(row[1]);
    const optionsText = cleanMarkdownEscapes(row[2]);

    const optMatch = optionsText.match(
      /^\(A\)\s*(.*?)\s*\(B\)\s*(.*?)\s*\(C\)\s*(.*?)\s*\(D\)\s*(.*?)$/
    );
    if (!optMatch) {
      throw new Error(`Không parse được options bảng ${lessonId} câu #${num}: "${optionsText}"`);
    }

    const qId = `${lessonId}-${num}`;
    const keyInfo = ANSWER_KEYS[qId];
    if (!keyInfo) {
      throw new Error(`Thiếu answer key cho câu ${qId}`);
    }

    questions.push({
      id: qId,
      lessonId,
      sectionId: keyInfo.sectionId,
      part,
      numberInSource: num,
      stem,
      options: {
        A: optMatch[1].trim(),
        B: optMatch[2].trim(),
        C: optMatch[3].trim(),
        D: optMatch[4].trim(),
      },
      answer: keyInfo.answer,
      explanationVi: keyInfo.explanationVi,
      translationVi: null, // File gốc không có bản dịch cho bảng Trạng từ
      answerStatus: 'ai-generated',
    });
  }

  return questions;
}

/**
 * Chia dòng lý thuyết của 1 bài thành summary + sections + subsections
 */
function buildLessonSections(
  lessonLines: string[],
  lessonId: LessonId,
  sectionHeaderMatcher: (line: string) => { level: 1 | 2; title: string; id: string } | null
): { summaryBlocks: TheoryBlock[]; sections: LessonSection[] } {
  const summaryLines: string[] = [];
  const rawSections: {
    id: string;
    title: string;
    lines: string[];
    subsections: { id: string; title: string; lines: string[] }[];
  }[] = [];

  let currentSec: (typeof rawSections)[number] | null = null;
  let currentSub: { id: string; title: string; lines: string[] } | null = null;

  for (const line of lessonLines) {
    const trimmed = line.trim();
    if (trimmed === '**Tóm tắt**' || trimmed === '## Tóm tắt') {
      continue;
    }

    const matched = sectionHeaderMatcher(trimmed);
    if (matched) {
      if (matched.level === 1) {
        currentSub = null;
        currentSec = { id: matched.id, title: matched.title, lines: [], subsections: [] };
        rawSections.push(currentSec);
      } else if (currentSec) {
        currentSub = { id: matched.id, title: matched.title, lines: [] };
        currentSec.subsections.push(currentSub);
      }
      continue;
    }

    if (!currentSec) {
      summaryLines.push(line);
    } else if (currentSub) {
      currentSub.lines.push(line);
    } else {
      currentSec.lines.push(line);
    }
  }

  const summaryBlocks = parseTheoryBlocks(summaryLines);
  const sections: LessonSection[] = rawSections.map((sec) => ({
    id: sec.id,
    title: sec.title,
    blocks: parseTheoryBlocks(sec.lines),
    subsections: sec.subsections.map((sub) => ({
      id: sub.id,
      title: sub.title,
      blocks: parseTheoryBlocks(sub.lines),
    })),
    quickCheckQuestionIds: [],
  }));

  // Gán quickCheckQuestionIds (2-3 câu đại diện cho từng section) từ ANSWER_KEYS
  for (const sec of sections) {
    const matchingQIds = Object.entries(ANSWER_KEYS)
      .filter(([qId, info]) => qId.startsWith(`${lessonId}-`) && info.sectionId === sec.id)
      .map(([qId]) => qId);
    sec.quickCheckQuestionIds = matchingQIds.slice(0, 3);
  }

  return { summaryBlocks, sections };
}

function main() {
  const raw = fs.readFileSync(SOURCE_PATH, 'utf8');
  const lines = raw.split(/\r?\n/);

  // Định vị 4 bài trong Grammar-source.md
  const nounStart = lines.findIndex((l) => l.trim() === '**Danh từ (Noun)**');
  const pronounStart = lines.findIndex((l) => l.trim() === '**Đại từ (Pronoun)**');
  const adjStart = lines.findIndex((l) => l.trim() === '# Tính từ (Adjective)');
  const advStart = lines.findIndex((l) => l.trim() === '**Trạng từ (Adverb)**');

  if ([nounStart, pronounStart, adjStart, advStart].some((idx) => idx === -1)) {
    throw new Error('Không tìm thấy mốc phân chia 4 bài trong Grammar-source.md');
  }

  const nounSlice = lines.slice(nounStart + 1, pronounStart);
  const pronounSlice = lines.slice(pronounStart + 1, adjStart);
  const adjSlice = lines.slice(adjStart + 1, advStart);
  const advSlice = lines.slice(advStart + 1);

  // Đọc bảng tham khảo phụ từ vocab-tables.json nếu đã chạy parse:vocab
  let vocabTables: {
    determinerTable?: { category: string; items: string }[];
    pronounTable?: {
      personLabel: string;
      subject: string;
      object: string;
      possessiveAdj: string;
      possessivePronoun: string;
      reflexive: string;
      meanings: string;
    }[];
  } = {};
  if (fs.existsSync(VOCAB_TABLES_PATH)) {
    vocabTables = JSON.parse(fs.readFileSync(VOCAB_TABLES_PATH, 'utf8'));
  }

  // === 1. BÀI DANH TỪ ===
  const nounExStart = nounSlice.findIndex((l) => l.trim().startsWith('**6. Bài tập thực hành'));
  const nounSelfIdx = nounSlice.findIndex((l) => l.trim().startsWith('**Cách tự đánh giá:**'));
  const nounTheoryLines = nounSlice.slice(0, nounExStart);
  const nounQuestionLines = nounSlice.slice(nounExStart + 3, nounSelfIdx);
  const nounSelfNote = cleanMarkdownEscapes(nounSlice.slice(nounSelfIdx).join(' '))
    .replace(/^\*\*Cách tự đánh giá:\*\*\s*/i, '');

  const nounParsed = buildLessonSections(nounTheoryLines, 'noun', (trimmed) => {
    const m1 = trimmed.match(/^\*\*(\d+)\.\s+(.+)\*\*$/);
    if (m1) {
      return { level: 1, title: `${m1[1]}. ${m1[2]}`, id: `noun-${m1[1]}` };
    }
    const m2 = trimmed.match(/^\*\*(\d+\.\d+)\.\s+(.+)\*\*$/);
    if (m2) {
      return { level: 2, title: `${m2[1]}. ${m2[2]}`, id: `noun-${m2[1].replace('.', '-')}` };
    }
    return null;
  });
  const nounQuestions = parseNumberedQuestions(nounQuestionLines, 'noun');

  // === 2. BÀI ĐẠI TỪ ===
  const pronounExStart = pronounSlice.findIndex((l) => l.trim().startsWith('**7. Bài tập thực hành'));
  const pronounSelfIdx = pronounSlice.findIndex((l) => l.trim().startsWith('**Cách tự đánh giá:**'));
  const pronounTheoryLines = pronounSlice.slice(0, pronounExStart);
  const pronounQuestionLines = pronounSlice.slice(pronounExStart + 4, pronounSelfIdx);
  const pronounSelfNote = cleanMarkdownEscapes(pronounSlice.slice(pronounSelfIdx).join(' '))
    .replace(/^\*\*Cách tự đánh giá:\*\*\s*/i, '');

  const pronounParsed = buildLessonSections(pronounTheoryLines, 'pronoun', (trimmed) => {
    const m1 = trimmed.match(/^\*\*(\d+)\.\s+(.+)\*\*$/);
    if (m1) {
      return { level: 1, title: `${m1[1]}. ${m1[2]}`, id: `pronoun-${m1[1]}` };
    }
    const m2 = trimmed.match(/^\*\*(\d+\.\d+)\.\s+(.+)\*\*$/);
    if (m2) {
      return { level: 2, title: `${m2[1]}. ${m2[2]}`, id: `pronoun-${m2[1].replace('.', '-')}` };
    }
    return null;
  });
  const pronounQuestions = parseNumberedQuestions(pronounQuestionLines, 'pronoun');

  // === 3. BÀI TÍNH TỪ ===
  const adjExStart = adjSlice.findIndex((l) => l.trim().startsWith('## 6. Bài tập thực hành'));
  const adjTheoryLines = adjSlice.slice(0, adjExStart);
  const adjQuestionLines = adjSlice.slice(adjExStart + 2);

  const adjParsed = buildLessonSections(adjTheoryLines, 'adjective', (trimmed) => {
    const m1 = trimmed.match(/^##\s+(\d+)\.\s+(.+)$/);
    if (m1) {
      return { level: 1, title: `${m1[1]}. ${m1[2]}`, id: `adjective-${m1[1]}` };
    }
    const m2 = trimmed.match(/^###+\s+(\d+(?:\.\d+)+)\.\s+(.+)$/);
    if (m2) {
      return {
        level: 2,
        title: `${m2[1]}. ${cleanMarkdownEscapes(m2[2])}`,
        id: `adjective-${m2[1].replace(/\./g, '-')}`,
      };
    }
    return null;
  });
  const adjQuestions = parseNumberedQuestions(adjQuestionLines, 'adjective');

  // === 4. BÀI TRẠNG TỪ ===
  const advVocabStart = advSlice.findIndex((l) => l.trim().startsWith('**2. Từ vựng phần lý thuyết**'));
  const advPartAStart = advSlice.findIndex((l) => l.trim().startsWith('**3. Bài tập phần A'));
  const advPartBStart = advSlice.findIndex((l) => l.trim().startsWith('**4. Bài tập phần B'));
  // Giữ toàn bộ phần 1 (lý thuyết) và phần 2 (từ vựng phần lý thuyết) trong lý thuyết Trạng từ
  const advTheoryLines = advSlice.slice(0, advPartAStart);
  const advPartALines = advSlice.slice(advPartAStart + 1, advPartBStart);
  const advPartBLines = advSlice.slice(advPartBStart + 1);

  const advParsed = buildLessonSections(advTheoryLines, 'adverb', (trimmed) => {
    // Lưu ý: dòng "**1. Lý thuyết trạng từ**" hoặc "**2. Từ vựng phần lý thuyết**"
    const mTop = trimmed.match(/^\*\*(\d+)\.\s+(.+)\*\*$/);
    if (mTop) {
      return { level: 1, title: `${mTop[1]}. ${mTop[2]}`, id: `adverb-${mTop[1]}` };
    }
    // Mục 1.1 -> 1.7: hiển thị thành section cấp 1 để có Kiểm tra nhanh riêng từng mục quan trọng
    const mSub = trimmed.match(/^\*\*(\d+\.\d+)\s+(.+?)\*\*/);
    if (mSub) {
      return {
        level: 1,
        title: `${mSub[1]} ${mSub[2].replace(/:$/, '')}`,
        id: `adverb-${mSub[1].replace('.', '-')}`,
      };
    }
    if (advVocabStart !== -1 && /^\*\*[a-f]\)\s+/.test(trimmed)) {
      const mLetter = trimmed.match(/^\*\*([a-f]\)\s+[^*]+)\*\*/);
      if (mLetter) {
        return {
          level: 2,
          title: cleanMarkdownEscapes(mLetter[1]),
          id: `adverb-vocab-${mLetter[1][0]}`,
        };
      }
    }
    return null;
  });

  const advPartAQuestions = parseTableQuestions(advPartALines, 'adverb', 'A');
  const advPartBQuestions = parseTableQuestions(advPartBLines, 'adverb', 'B');

  const lessons: Lesson[] = [
    {
      id: 'noun',
      order: 1,
      title: 'Danh từ',
      englishTitle: 'Noun',
      summaryBlocks: nounParsed.summaryBlocks,
      sections: nounParsed.sections,
      ...(vocabTables.determinerTable
        ? {
            extraReferenceTables: [
              {
                title: 'Bảng tham khảo: Từ hạn định và Lượng từ đi kèm danh từ',
                description: 'Tổng hợp từ nguồn từ vựng bài Danh từ để tra cứu nhanh khi làm Part 5.',
                headers: ['Nhóm danh từ đi kèm', 'Từ hạn định / Lượng từ'],
                rows: vocabTables.determinerTable.map((r) => [r.category, r.items]),
              },
            ],
          }
        : {}),
      selfAssessmentNote: nounSelfNote,
      passingScore: 16,
      totalExercises: nounQuestions.length,
    },
    {
      id: 'pronoun',
      order: 2,
      title: 'Đại từ',
      englishTitle: 'Pronoun',
      summaryBlocks: pronounParsed.summaryBlocks,
      sections: pronounParsed.sections,
      ...(vocabTables.pronounTable
        ? {
            extraReferenceTables: [
              {
                title: 'Bảng biến đổi Đại từ nhân xưng – Sở hữu – Phản thân (5 cột)',
                description: 'Lưu ý: "It" không có đại từ sở hữu; "You" có 2 dạng phản thân (yourself, yourselves).',
                headers: ['Ngôi', 'Chủ ngữ', 'Tân ngữ', 'Tính từ sở hữu', 'Đại từ sở hữu', 'Đại từ phản thân'],
                rows: vocabTables.pronounTable.map((r) => [
                  r.personLabel,
                  r.subject,
                  r.object,
                  r.possessiveAdj,
                  r.possessivePronoun,
                  r.reflexive,
                ]),
              },
            ],
          }
        : {}),
      selfAssessmentNote: pronounSelfNote,
      passingScore: 24,
      totalExercises: pronounQuestions.length,
    },
    {
      id: 'adjective',
      order: 3,
      title: 'Tính từ',
      englishTitle: 'Adjective',
      summaryBlocks: adjParsed.summaryBlocks,
      sections: adjParsed.sections,
      passingScore: 24,
      totalExercises: adjQuestions.length,
    },
    {
      id: 'adverb',
      order: 4,
      title: 'Trạng từ',
      englishTitle: 'Adverb',
      summaryBlocks: advParsed.summaryBlocks,
      sections: advParsed.sections,
      passingScore: 8,
      totalExercises: advPartAQuestions.length,
    },
  ];

  const allQuestions: Question[] = [
    ...nounQuestions,
    ...pronounQuestions,
    ...adjQuestions,
    ...advPartAQuestions,
    ...advPartBQuestions,
  ];

  // Kiểm tra tự động số câu và đủ 4 đáp án A-D
  const counts = {
    noun: nounQuestions.length,
    pronoun: pronounQuestions.length,
    adjective: adjQuestions.length,
    adverbPartA: advPartAQuestions.length,
    adverbPartB: advPartBQuestions.length,
  };
  if (
    counts.noun !== 20 ||
    counts.pronoun !== 30 ||
    counts.adjective !== 30 ||
    counts.adverbPartA !== 10 ||
    counts.adverbPartB !== 20
  ) {
    throw new Error(`Số câu không khớp yêu cầu: ${JSON.stringify(counts)}`);
  }

  for (const q of allQuestions) {
    if (!q.stem.includes('______')) {
      throw new Error(`Câu ${q.id} thiếu chỗ trống ______: ${q.stem}`);
    }
    for (const k of ['A', 'B', 'C', 'D'] as OptionKey[]) {
      if (!q.options[k]) {
        throw new Error(`Câu ${q.id} thiếu đáp án ${k}`);
      }
    }
  }

  fs.mkdirSync(OUT_DATA_DIR, { recursive: true });
  fs.mkdirSync(OUT_DOCS_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DATA_DIR, 'lessons.json'), JSON.stringify(lessons, null, 2), 'utf8');
  fs.writeFileSync(path.join(OUT_DATA_DIR, 'questions.json'), JSON.stringify(allQuestions, null, 2), 'utf8');

  // Xuất docs/answers-to-review.md
  const uncertainQuestions = allQuestions.filter((q) => Boolean(ANSWER_KEYS[q.id]?.uncertainNote));
  const reviewLines: string[] = [
    '# Danh sách 110 câu hỏi và Đáp án gợi ý cần kiểm tra (`answerStatus: "ai-generated"`)',
    '',
    '> Lưu ý: File gốc `Grammar-source.md` không có đáp án. Toàn bộ đáp án dưới đây được xác định dựa trên lý thuyết trong bài và gắn `answerStatus: "ai-generated"`.',
    '',
    `- **Danh từ**: ${counts.noun} câu`,
    `- **Đại từ**: ${counts.pronoun} câu`,
    `- **Tính từ**: ${counts.adjective} câu`,
    `- **Trạng từ (Phần A)**: ${counts.adverbPartA} câu (không có bản dịch gốc → \`translationVi: null\`)`,
    `- **Tổng hợp 4 loại từ (Trạng từ Phần B)**: ${counts.adverbPartB} câu (không có bản dịch gốc → \`translationVi: null\`)`,
    '',
    '## Các câu cần chú ý / dễ gây phân vân khi rà soát',
    '',
    ...uncertainQuestions.map(
      (q) =>
        `- **${q.id}** (Đáp án **${q.answer}: ${q.options[q.answer]}**): ${q.stem} — *Ghi chú*: ${ANSWER_KEYS[q.id].uncertainNote}`
    ),
    '',
    '## Toàn bộ 110 câu hỏi',
    '',
  ];

  const groupLabels: { title: string; list: Question[] }[] = [
    { title: '1. Bài Danh từ (20 câu)', list: nounQuestions },
    { title: '2. Bài Đại từ (30 câu)', list: pronounQuestions },
    { title: '3. Bài Tính từ (30 câu)', list: adjQuestions },
    { title: '4. Bài Trạng từ – Phần A (10 câu)', list: advPartAQuestions },
    { title: '5. Tổng hợp 4 loại từ – Trạng từ Phần B (câu 11–30)', list: advPartBQuestions },
  ];

  for (const grp of groupLabels) {
    reviewLines.push(`### ${grp.title}`, '');
    for (const q of grp.list) {
      const flag = ANSWER_KEYS[q.id]?.uncertainNote ? ' ⚠️ **[CẦN KIỂM TRA]**' : '';
      reviewLines.push(
        `**Câu ${q.numberInSource}** (\`${q.id}\`)${flag}: ${q.stem}`,
        `- Lựa chọn: (A) ${q.options.A} | (B) ${q.options.B} | (C) ${q.options.C} | (D) ${q.options.D}`,
        `- Đáp án gợi ý: **(${q.answer}) ${q.options[q.answer]}** — *${q.explanationVi}*`,
        ...(q.translationVi ? [`- Dịch gốc: ${q.translationVi}`] : ['- Dịch gốc: *(không có trong file gốc — `null`)*']),
        ''
      );
    }
  }

  fs.writeFileSync(path.join(OUT_DOCS_DIR, 'answers-to-review.md'), reviewLines.join('\n'), 'utf8');

  console.log('=== BÁO CÁO PARSE NGỮ PHÁP & CÂU HỎI ===');
  console.log(`Số bài học: ${lessons.length}`);
  console.log(
    `Số câu hỏi: noun=${counts.noun}, pronoun=${counts.pronoun}, adjective=${counts.adjective}, adverbA=${counts.adverbPartA}, adverbB=${counts.adverbPartB} (Tổng: ${allQuestions.length})`
  );
  console.log(`Đã xuất: src/data/lessons.json, src/data/questions.json, docs/answers-to-review.md`);
}

main();
