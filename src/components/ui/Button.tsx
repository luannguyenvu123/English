import React from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--accent-primary)] text-white border-transparent hover:bg-[var(--accent-primary-hover)]',
  secondary:
    'bg-[#1C1917] text-[#FAF7F2] border-transparent hover:bg-[#292524] dark:bg-[#F5F2EB] dark:text-[#141210] dark:hover:bg-[#E7E2D8]',
  outline:
    'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-strong)] hover:bg-[var(--bg-surface-muted)]',
  ghost:
    'bg-transparent text-[var(--text-secondary)] border-transparent hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]',
  danger:
    'bg-[#B91C1C] text-white border-transparent hover:bg-[#991B1B] dark:bg-[#DC2626] dark:hover:bg-[#EF4444]',
  success:
    'bg-[#047857] text-white border-transparent hover:bg-[#065F46] dark:bg-[#059669] dark:hover:bg-[#10B981]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[44px] sm:min-h-[36px] px-3 py-1.5 text-xs gap-1.5 rounded-lg',
  md: 'min-h-[44px] px-4 py-2.5 text-sm gap-2 rounded-lg',
  lg: 'min-h-[48px] px-5 py-3 text-base gap-2 rounded-xl',
};

export function Button({
  variant = 'outline',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center border font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
}
