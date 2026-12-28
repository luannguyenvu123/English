import {
  BarChart3,
  Briefcase,
  CalendarClock,
  Clock,
  Factory,
  Layers,
  MessageSquare,
  Plane,
  Sparkles,
  Star,
  Users,
  Wallet,
} from 'lucide-react';
import type { DeckAccent, DeckIconName } from '../types';

const ICONS = {
  briefcase: Briefcase,
  users: Users,
  chart: BarChart3,
  wallet: Wallet,
  plane: Plane,
  factory: Factory,
  messages: MessageSquare,
  clock: Clock,
  sparkles: Sparkles,
  layers: Layers,
  calendar: CalendarClock,
  star: Star,
} satisfies Record<DeckIconName, typeof Briefcase>;

interface DeckIconProps {
  icon: DeckIconName;
  accent: DeckAccent;
  size?: 'sm' | 'md' | 'lg';
  filledStar?: boolean;
}

export function DeckIcon({ icon, accent, size = 'md', filledStar = false }: DeckIconProps) {
  const Icon = ICONS[icon];
  const sizeClass = size === 'sm' ? 'icon-tile-sm' : size === 'lg' ? 'icon-tile-lg' : '';
  const iconClass = size === 'sm' ? 'h-[18px] w-[18px]' : size === 'lg' ? 'h-7 w-7' : 'h-[22px] w-[22px]';

  return (
    <span className={`icon-tile accent-${accent} ${sizeClass}`} aria-hidden="true">
      <Icon
        className={`${iconClass} ${filledStar && icon === 'star' ? 'fill-current' : ''}`}
        strokeWidth={2}
      />
    </span>
  );
}
