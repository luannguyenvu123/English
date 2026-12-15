import { useEffect, useState } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { storageService } from '../services/storage';
import { applyThemePreference, subscribeSystemThemeChange } from '../utils/theme';
import type { ThemePreference } from '../types';

const THEME_OPTIONS: { value: ThemePreference; label: string; ariaLabel: string }[] = [
  { value: 'light', label: 'Sáng', ariaLabel: 'Chuyển sang giao diện sáng' },
  { value: 'dark', label: 'Tối', ariaLabel: 'Chuyển sang giao diện tối' },
  { value: 'system', label: 'Hệ thống', ariaLabel: 'Dùng giao diện theo hệ điều hành' },
];

export function ThemeToggle() {
  const [pref, setPref] = useState<ThemePreference>(() => storageService.getThemePreference());

  useEffect(() => {
    applyThemePreference(pref);
    if (pref !== 'system') return;
    return subscribeSystemThemeChange(() => applyThemePreference('system'));
  }, [pref]);

  const handleSelect = (next: ThemePreference) => {
    setPref(next);
    storageService.setThemePreference(next);
    applyThemePreference(next);
  };

  const cycleNext = () => {
    const order: ThemePreference[] = ['system', 'light', 'dark'];
    const idx = order.indexOf(pref);
    handleSelect(order[(idx + 1) % order.length]);
  };

  const currentOpt = THEME_OPTIONS.find((o) => o.value === pref) ?? THEME_OPTIONS[2];

  return (
    <div className="flex items-center">
      <button
        type="button"
        onClick={cycleNext}
        aria-label={`Giao diện hiện tại: ${currentOpt.label}. Nhấn để đổi giao diện sáng, tối hoặc theo hệ thống`}
        title={`Giao diện: ${currentOpt.label} (nhấn để đổi)`}
        className="lg:hidden inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer whitespace-nowrap"
      >
        {pref === 'light' && <Sun className="h-3.5 w-3.5 text-[#B45309] dark:text-[#FBBF24]" strokeWidth={2} aria-hidden="true" />}
        {pref === 'dark' && <Moon className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" strokeWidth={2} aria-hidden="true" />}
        {pref === 'system' && <Monitor className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />}
        <span>{currentOpt.label}</span>
      </button>

      <div
        role="radiogroup"
        aria-label="Chọn giao diện sáng hoặc tối"
        className="hidden lg:inline-flex items-center rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface-muted)] p-0.5"
      >
        {THEME_OPTIONS.map((opt) => {
          const active = pref === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={opt.ariaLabel}
              onClick={() => handleSelect(opt.value)}
              className={`inline-flex min-h-[32px] items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-default)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-transparent'
              }`}
            >
              {opt.value === 'light' && <Sun className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />}
              {opt.value === 'dark' && <Moon className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />}
              {opt.value === 'system' && <Monitor className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
