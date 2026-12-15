import type { LessonId, QuizScopeId } from '../types';

export interface PosTheme {
  id: LessonId;
  nameVi: string;
  nameEn: string;
  shortTag: string;
  description: string;
  /** Lớp màu cố định xuyên suốt toàn app (Sáng & Tối, đạt độ tương phản WCAG AA >= 4.5:1) */
  bgSoft: string;
  bgSolid: string;
  bgSolidHover: string;
  text: string;
  border: string;
  accentLeft: string;
  ring: string;
  badge: string;
  markBg: string;
}

export const LESSON_THEMES: Record<LessonId, PosTheme> = {
  noun: {
    id: 'noun',
    nameVi: 'Danh từ',
    nameEn: 'Noun',
    shortTag: 'N',
    description: 'Nhận diện đuôi danh từ, vị trí trong câu, đếm được / không đếm được, người / vật.',
    bgSoft: 'bg-[#EFF6FF] dark:bg-[#172554]/55',
    bgSolid: 'bg-[#1D4ED8] dark:bg-[#2563EB]',
    bgSolidHover: 'hover:bg-[#1E40AF] dark:hover:bg-[#3B82F6]',
    text: 'text-[#1E40AF] dark:text-[#BFDBFE]',
    border: 'border-[#BFDBFE] dark:border-[#1D4ED8]/70',
    accentLeft: 'border-l-4 border-l-[#1D4ED8] dark:border-l-[#60A5FA]',
    ring: 'focus-visible:ring-[#1D4ED8]',
    badge: 'bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE] dark:bg-[#172554] dark:text-[#BFDBFE] dark:border-[#1D4ED8]',
    markBg: 'bg-[#DBEAFE] text-[#1E3A8A] dark:bg-[#1E3A8A]/85 dark:text-[#EFF6FF]',
  },
  pronoun: {
    id: 'pronoun',
    nameVi: 'Đại từ',
    nameEn: 'Pronoun',
    shortTag: 'Pron',
    description: 'Đại từ nhân xưng, tính từ & đại từ sở hữu, phản thân, chỉ định và bất định.',
    bgSoft: 'bg-[#F5F3FF] dark:bg-[#2E1065]/50',
    bgSolid: 'bg-[#6D28D9] dark:bg-[#7C3AED]',
    bgSolidHover: 'hover:bg-[#5B21B6] dark:hover:bg-[#8B5CF6]',
    text: 'text-[#5B21B6] dark:text-[#DDD6FE]',
    border: 'border-[#DDD6FE] dark:border-[#6D28D9]/70',
    accentLeft: 'border-l-4 border-l-[#6D28D9] dark:border-l-[#A78BFA]',
    ring: 'focus-visible:ring-[#6D28D9]',
    badge: 'bg-[#F5F3FF] text-[#5B21B6] border-[#DDD6FE] dark:bg-[#2E1065] dark:text-[#DDD6FE] dark:border-[#6D28D9]',
    markBg: 'bg-[#EDE9FE] text-[#4C1D95] dark:bg-[#4C1D95]/85 dark:text-[#F5F3FF]',
  },
  adjective: {
    id: 'adjective',
    nameVi: 'Tính từ',
    nameEn: 'Adjective',
    shortTag: 'Adj',
    description: 'Chức năng, vị trí, đuôi tính từ, tính từ -ed/-ing, so sánh bằng/hơn/nhất.',
    bgSoft: 'bg-[#FFFBEB] dark:bg-[#451A03]/50',
    bgSolid: 'bg-[#B45309] dark:bg-[#D97706]',
    bgSolidHover: 'hover:bg-[#92400E] dark:hover:bg-[#F59E0B]',
    text: 'text-[#92400E] dark:text-[#FDE68A]',
    border: 'border-[#FDE68A] dark:border-[#B45309]/70',
    accentLeft: 'border-l-4 border-l-[#B45309] dark:border-l-[#FBBF24]',
    ring: 'focus-visible:ring-[#B45309]',
    badge: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A] dark:bg-[#451A03] dark:text-[#FDE68A] dark:border-[#B45309]',
    markBg: 'bg-[#FEF3C7] text-[#78350F] dark:bg-[#78350F]/85 dark:text-[#FFFBEB]',
  },
  adverb: {
    id: 'adverb',
    nameVi: 'Trạng từ',
    nameEn: 'Adverb',
    shortTag: 'Adv',
    description: 'Cách thành lập adj + -ly, bẫy đặc biệt, 6 vị trí trong câu và bảng ôn tập tổng hợp.',
    bgSoft: 'bg-[#ECFDF5] dark:bg-[#022C22]/55',
    bgSolid: 'bg-[#047857] dark:bg-[#059669]',
    bgSolidHover: 'hover:bg-[#065F46] dark:hover:bg-[#10B981]',
    text: 'text-[#065F46] dark:text-[#A7F3D0]',
    border: 'border-[#A7F3D0] dark:border-[#047857]/70',
    accentLeft: 'border-l-4 border-l-[#047857] dark:border-l-[#34D399]',
    ring: 'focus-visible:ring-[#047857]',
    badge: 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0] dark:bg-[#022C22] dark:text-[#A7F3D0] dark:border-[#047857]',
    markBg: 'bg-[#D1FAE5] text-[#064E3B] dark:bg-[#064E3B]/85 dark:text-[#ECFDF5]',
  },
};

export const MIXED_SCOPE_THEME = {
  id: 'mixed' as QuizScopeId,
  nameVi: 'Tổng hợp 4 loại từ',
  nameEn: 'Mixed Review (Part B)',
  description: '20 câu tổng hợp Danh từ, Đại từ, Tính từ, Trạng từ (câu 11–30 từ bài Trạng từ Phần B).',
  bgSoft: 'bg-[var(--bg-surface-muted)]',
  bgSolid: 'bg-[#1C1917] dark:bg-[#F5F2EB]',
  bgSolidHover: 'hover:bg-[#292524] dark:hover:bg-[#E7E2D8]',
  text: 'text-[var(--text-primary)]',
  border: 'border-[var(--border-strong)]',
  badge: 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)] border-[var(--border-strong)]',
};

/** Lấy màu badge cho ký hiệu loại từ trong từ vựng (n, v, adj, adv, pron, prep, phrase) */
export function getVocabPosBadgeClass(pos: string): string {
  const p = pos.toLowerCase();
  if (p === 'n' || p.includes('n')) {
    if (p === 'v/n' || p === 'n/v') {
      return 'bg-[#F0F9FF] text-[#075985] border-[#BAE6FD] dark:bg-[#0C4A6E] dark:text-[#BAE6FD] dark:border-[#0284C7]';
    }
    return LESSON_THEMES.noun.badge;
  }
  if (p === 'pron') return LESSON_THEMES.pronoun.badge;
  if (p === 'adj') return LESSON_THEMES.adjective.badge;
  if (p === 'adv') return LESSON_THEMES.adverb.badge;
  if (p === 'v') {
    return 'bg-[#FFF1F2] text-[#9F1239] border-[#FECDD3] dark:bg-[#4C0519] dark:text-[#FECDD3] dark:border-[#BE123C]';
  }
  if (p === 'prep') {
    return 'bg-[#F0FDFA] text-[#115E59] border-[#99F6E4] dark:bg-[#134E4A] dark:text-[#99F6E4] dark:border-[#0D9488]';
  }
  return 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] border-[var(--border-strong)]';
}

export function getPosLabelVi(pos: string): string {
  const map: Record<string, string> = {
    n: 'Danh từ (n)',
    v: 'Động từ (v)',
    adj: 'Tính từ (adj)',
    adv: 'Trạng từ (adv)',
    pron: 'Đại từ (pron)',
    prep: 'Giới từ (prep)',
    'v/n': 'Động/Danh từ (v/n)',
    phrase: 'Cụm từ',
  };
  return map[pos.toLowerCase()] ?? pos;
}
