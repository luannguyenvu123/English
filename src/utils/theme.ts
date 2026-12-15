import type { ThemePreference } from '../types';

export function resolveIsDark(pref: ThemePreference): boolean {
  if (pref === 'dark') return true;
  if (pref === 'light') return false;
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  return false;
}

export function applyThemePreference(pref: ThemePreference): boolean {
  const isDark = resolveIsDark(pref);
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.classList.toggle('dark', isDark);
    root.style.colorScheme = isDark ? 'dark' : 'light';

    // Cập nhật thẻ theme-color để thanh địa chỉ Safari đồng bộ khi người dùng chọn Sáng/Tối thủ công
    const bgHex = isDark ? '#141210' : '#FAF7F2';
    const metas = document.querySelectorAll('meta[name="theme-color"]');
    metas.forEach((meta) => {
      if (pref === 'system') {
        const media = meta.getAttribute('media') ?? '';
        meta.setAttribute('content', media.includes('dark') ? '#141210' : '#FAF7F2');
      } else {
        meta.setAttribute('content', bgHex);
      }
    });
  }
  return isDark;
}

export function subscribeSystemThemeChange(callback: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const handler = () => callback();
  mq.addEventListener('change', handler);
  return () => mq.removeEventListener('change', handler);
}
