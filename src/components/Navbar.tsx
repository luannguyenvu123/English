import { Link, NavLink } from 'react-router-dom';
import { BookOpen, AlertCircle, Library, Layers, FlipHorizontal } from 'lucide-react';
import { storageService } from '../services/storage';
import { useEffect, useState } from 'react';
import { ThemeToggle } from './ThemeToggle';

export function Navbar() {
  const [mistakeCount, setMistakeCount] = useState(0);

  useEffect(() => {
    const sync = () => setMistakeCount(storageService.getProgress().mistakeQuestionIds.length);
    sync();
    window.addEventListener('storage', sync);
    window.addEventListener('app-progress-updated', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('app-progress-updated', sync);
    };
  }, []);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex min-h-[44px] sm:min-h-[40px] items-center gap-1.5 px-2.5 sm:px-3 py-2 text-sm font-semibold transition-colors whitespace-nowrap border-b-2 ${
      isActive
        ? 'border-[var(--accent-primary)] text-[var(--text-primary)]'
        : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
    }`;

  return (
    <header className="sticky top-0 z-30 header-unstick-landscape border-b border-[var(--border-default)] bg-[var(--bg-surface)]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-1.5 pb-2 safe-header">
        <div className="flex items-center justify-between w-full lg:w-auto gap-3">
          <Link to="/" className="flex min-h-[44px] items-center gap-2.5 text-[var(--text-primary)] shrink-0">
            <span className="font-mono-num flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)] font-bold text-sm">
              P5
            </span>
            <div className="leading-tight">
              <span className="font-editorial block font-bold text-base sm:text-xl tracking-tight">
                Sổ tay TOEIC Part 5
              </span>
              <span className="hidden sm:block text-xs text-[var(--text-muted)]">
                Ngữ pháp nền tảng &amp; Từ vựng
              </span>
            </div>
          </Link>

          <div className="lg:hidden">
            <ThemeToggle />
          </div>
        </div>

        <div className="flex items-center gap-3 w-full lg:w-auto justify-between lg:justify-end">
          <nav
            aria-label="Điều hướng chính"
            className="flex flex-wrap sm:flex-nowrap items-center gap-x-1 gap-y-0.5"
          >
            <NavLink to="/" end className={navLinkClass}>
              <BookOpen className="h-4 w-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <span>Bài học</span>
            </NavLink>
            <NavLink to="/vocab" className={navLinkClass}>
              <Library className="h-4 w-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <span>Từ vựng</span>
            </NavLink>
            <NavLink to="/study" className={navLinkClass}>
              <FlipHorizontal className="h-4 w-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <span>Flashcard</span>
            </NavLink>
            <NavLink to="/quiz/mixed" className={navLinkClass}>
              <Layers className="h-4 w-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <span className="hidden sm:inline">Tổng hợp</span>
              <span className="sm:hidden">Ôn</span>
            </NavLink>
            <NavLink to="/mistakes" className={navLinkClass}>
              <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <span>Sổ câu sai</span>
              {mistakeCount > 0 && (
                <span className="font-mono-num ml-0.5 rounded-md bg-[#B91C1C] px-1.5 py-0.5 text-[11px] font-bold text-white">
                  {mistakeCount}
                </span>
              )}
            </NavLink>
          </nav>

          <div className="hidden lg:block pl-2 border-l border-[var(--border-default)] shrink-0">
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
