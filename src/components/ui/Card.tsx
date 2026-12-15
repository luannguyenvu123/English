import React from 'react';

export type CardVariant = 'default' | 'muted' | 'elevated' | 'ruled';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
}

const CARD_VARIANTS: Record<CardVariant, string> = {
  default: 'bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl',
  muted: 'bg-[var(--bg-surface-muted)] border border-[var(--border-default)] rounded-xl',
  elevated:
    'bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-2xl shadow-[var(--shadow-flashcard)]',
  ruled:
    'bg-[var(--bg-surface)] border-y border-[var(--border-default)] sm:border sm:rounded-xl',
};

export function Card({ variant = 'default', className = '', children, ...rest }: CardProps) {
  return (
    <div className={`${CARD_VARIANTS[variant]} ${className}`} {...rest}>
      {children}
    </div>
  );
}
