import React from 'react';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-8 sm:p-10 text-center space-y-3">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--bg-surface-muted)] text-[var(--text-muted)]">
        {icon}
      </div>
      <h2 className="font-editorial text-xl font-bold text-[var(--text-primary)]">{title}</h2>
      <p className="mx-auto max-w-md text-sm sm:text-base text-[var(--text-secondary)]">
        {description}
      </p>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
