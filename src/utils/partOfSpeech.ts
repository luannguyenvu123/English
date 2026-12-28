const POS_LABELS: Record<string, string> = {
  n: 'Danh từ',
  v: 'Động từ',
  adj: 'Tính từ',
  adv: 'Trạng từ',
  prep: 'Giới từ',
  pron: 'Đại từ',
  conj: 'Liên từ',
  det: 'Từ hạn định',
  phrase: 'Cụm từ',
  'v/n': 'Động từ / Danh từ',
};

const POS_VARIANTS: Record<string, string> = {
  n: 'n',
  v: 'v',
  adj: 'adj',
  adv: 'adv',
  prep: 'prep',
  pron: 'pron',
  'v/n': 'mixed',
  phrase: 'phrase',
};

export function getPosLabel(pos: string): string {
  const key = pos.trim().toLowerCase();
  return POS_LABELS[key] ?? (key ? key.toUpperCase() : 'Từ vựng');
}

export function getPosVariant(pos: string): string {
  const key = pos.trim().toLowerCase();
  return POS_VARIANTS[key] ?? 'phrase';
}
