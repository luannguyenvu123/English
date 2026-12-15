import React from 'react';

export type BadgeVariant = 'neutral' | 'accent' | 'success' | 'danger' | 'warning';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  neutral:
    'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] border-[var(--border-strong)]',
  accent:
    'bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE] dark:bg-[#172554] dark:text-[#BFDBFE] dark:border-[#1D4ED8]',
  success:
    'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0] dark:bg-[#052E16] dark:text-[#A7F3D0] dark:border-[#047857]',
  danger:
    'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA] dark:bg-[#450A0A] dark:text-[#FECACA] dark:border-[#DC2626]',
  warning:
    'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A] dark:bg-[#451A03] dark:text-[#FDE68A] dark:border-[#B45309]',
};

export function Badge({ variant = 'neutral', className = '', children, ...rest }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-xs font-bold leading-snug ${BADGE_CLASSES[variant]} ${className}`}
      {...rest}
    >
      {children}
    </span>
  );
}
