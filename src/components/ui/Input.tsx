import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leftIcon?: React.ReactNode;
}

export function Input({ leftIcon, className = '', ...rest }: InputProps) {
  return (
    <div className="relative w-full min-w-0">
      {leftIcon && (
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]">
          {leftIcon}
        </span>
      )}
      <input
        className={`w-full min-w-0 min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] py-2 ${
          leftIcon ? 'pl-9' : 'pl-3'
        } pr-3 text-base sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:border-[var(--accent-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]/30 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
        {...rest}
      />
    </div>
  );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {}

export function Select({ className = '', children, ...rest }: SelectProps) {
  return (
    <select
      className={`w-full min-w-0 min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-base sm:text-sm text-[var(--text-primary)] transition-colors focus:border-[var(--accent-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]/30 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      {...rest}
    >
      {children}
    </select>
  );
}
