import deckMembershipRaw from './deckMembership.json';
import type { DeckAccent, DeckIconName, TopicDeckDefinition } from '../types';

const deckMembership = deckMembershipRaw as Record<string, string[]>;

interface TopicDeckMeta {
  id: string;
  title: string;
  description: string;
  icon: DeckIconName;
  accent: DeckAccent;
}

const TOPIC_META: TopicDeckMeta[] = [
  {
    id: 'office',
    title: 'Văn phòng & Công việc',
    description: 'Vật dụng, quy trình và động từ thường dùng trong môi trường làm việc.',
    icon: 'briefcase',
    accent: 'blue',
  },
  {
    id: 'people',
    title: 'Con người & Tuyển dụng',
    description: 'Vị trí công việc, tuyển dụng và những phẩm chất nơi công sở.',
    icon: 'users',
    accent: 'violet',
  },
  {
    id: 'business',
    title: 'Kinh doanh & Tiếp thị',
    description: 'Công ty, thị trường, thương hiệu và hiệu quả kinh doanh.',
    icon: 'chart',
    accent: 'emerald',
  },
  {
    id: 'finance',
    title: 'Tài chính & Mua sắm',
    description: 'Kế toán, chi phí, giá cả và các từ vựng mua sắm thiết yếu.',
    icon: 'wallet',
    accent: 'amber',
  },
  {
    id: 'travel',
    title: 'Du lịch & Khách sạn',
    description: 'Sân bay, khách sạn, di chuyển và các tình huống khi đi xa.',
    icon: 'plane',
    accent: 'cyan',
  },
  {
    id: 'operations',
    title: 'Sản xuất & Giao nhận',
    description: 'Nhà máy, kho bãi, vận chuyển, kiểm tra và an toàn lao động.',
    icon: 'factory',
    accent: 'orange',
  },
  {
    id: 'communication',
    title: 'Giao tiếp & Hội họp',
    description: 'Email, cuộc họp, thuyết trình và các động từ giao tiếp.',
    icon: 'messages',
    accent: 'rose',
  },
  {
    id: 'time',
    title: 'Thời gian & Liên kết',
    description: 'Tần suất, thời hạn, trình tự và các từ nối câu.',
    icon: 'clock',
    accent: 'teal',
  },
  {
    id: 'describing',
    title: 'Mô tả & Đánh giá',
    description: 'Từ miêu tả tính chất, mức độ, cảm xúc và đánh giá.',
    icon: 'sparkles',
    accent: 'indigo',
  },
];

export const topicDecks: TopicDeckDefinition[] = TOPIC_META.map((meta) => ({
  ...meta,
  cardIds: deckMembership[meta.id] ?? [],
}));

export const SMART_DECK_IDS = ['all', 'due', 'starred'] as const;

export interface SmartDeckMeta {
  id: (typeof SMART_DECK_IDS)[number];
  title: string;
  description: string;
  icon: DeckIconName;
  accent: DeckAccent;
}

export const smartDeckMeta: SmartDeckMeta[] = [
  {
    id: 'all',
    title: 'Tất cả từ vựng',
    description: 'Toàn bộ từ và cụm từ trong kho từ vựng.',
    icon: 'layers',
    accent: 'blue',
  },
  {
    id: 'due',
    title: 'Cần ôn hôm nay',
    description: 'Những từ đã đến hạn ôn theo lịch của bạn.',
    icon: 'calendar',
    accent: 'amber',
  },
  {
    id: 'starred',
    title: 'Từ đã gắn sao',
    description: 'Những từ bạn đánh dấu để xem lại.',
    icon: 'star',
    accent: 'amber',
  },
];

export function isSmartDeckId(deckId: string): deckId is SmartDeckMeta['id'] {
  return (SMART_DECK_IDS as readonly string[]).includes(deckId);
}
