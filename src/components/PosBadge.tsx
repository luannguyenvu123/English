import { getPosLabel, getPosVariant } from '../utils/partOfSpeech';

interface PosBadgeProps {
  pos: string;
  className?: string;
}

/** Nhãn từ loại nhỏ gọn, ví dụ: Danh từ, Động từ, Tính từ, Trạng từ, Cụm từ. */
export function PosBadge({ pos, className = '' }: PosBadgeProps) {
  const variant = getPosVariant(pos);
  return (
    <span className={`pos-badge pos-${variant} ${className}`} title={`Từ loại: ${getPosLabel(pos)}`}>
      {getPosLabel(pos)}
    </span>
  );
}
