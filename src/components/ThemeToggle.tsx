import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { storageService } from '../services/storage';
import { applyThemePreference, resolveIsDark, subscribeSystemThemeChange } from '../utils/theme';
import type { ThemePreference } from '../types';

export function ThemeToggle() {
  const [pref, setPref] = useState<ThemePreference>(() => storageService.getThemePreference());
  const [isDark, setIsDark] = useState<boolean>(() => resolveIsDark(pref));

  useEffect(() => {
    setIsDark(applyThemePreference(pref));
    if (pref !== 'system') return;
    return subscribeSystemThemeChange(() => setIsDark(applyThemePreference('system')));
  }, [pref]);

  const toggle = () => {
    const next: ThemePreference = isDark ? 'light' : 'dark';
    setPref(next);
    setIsDark(applyThemePreference(next));
    storageService.setThemePreference(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="btn btn-outline btn-icon"
      aria-label={isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
      title={isDark ? 'Giao diện sáng' : 'Giao diện tối'}
    >
      {isDark ? (
        <Sun className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
      ) : (
        <Moon className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
      )}
    </button>
  );
}
