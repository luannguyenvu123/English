import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BarChart3, Cloud, Home, Library, Search } from 'lucide-react';
import { useCloudSync } from '../hooks/useCloudSync';
import { ThemeToggle } from './ThemeToggle';

const NAV_ITEMS = [
  { to: '/', label: 'Trang chủ', icon: Home, end: true },
  { to: '/library', label: 'Thư viện', icon: Library, end: false },
  { to: '/progress', label: 'Tiến độ', icon: BarChart3, end: false },
];

export function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const sync = useCloudSync();
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (location.pathname === '/library') {
      setQuery(new URLSearchParams(location.search).get('q') ?? '');
    }
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if (event.key === '/' && !isTyping && searchRef.current) {
        event.preventDefault();
        searchRef.current.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/library?q=${encodeURIComponent(trimmed)}` : '/library');
  };

  return (
    <>
      <header className="app-header">
        <div className="app-container header-inner">
          <Link to="/" className="brand" aria-label="Voca — Trang chủ">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="h-[21px] w-[21px]" fill="none">
                <path
                  d="M5 6.5h4.1l2.9 9.2 2.9-9.2H19L13.9 19h-3.8L5 6.5Z"
                  fill="currentColor"
                />
                <circle cx="18.4" cy="6.6" r="1.7" fill="currentColor" opacity="0.65" />
              </svg>
            </span>
            <span className="brand-name">
              Voca<span className="brand-dot">.</span>
            </span>
          </Link>

          <nav className="nav-desktop" aria-label="Điều hướng chính">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
                >
                  <Icon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          <form className="header-search" onSubmit={handleSubmit} role="search">
            <Search className="header-search-icon h-4 w-4" strokeWidth={2} aria-hidden="true" />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tìm bộ thẻ hoặc từ vựng..."
              aria-label="Tìm bộ thẻ hoặc từ vựng"
            />
          </form>

          <div className="header-actions">
            <Link
              to="/library"
              className="btn btn-outline btn-icon mobile-search-btn"
              aria-label="Tìm kiếm trong thư viện"
              title="Tìm kiếm"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
            </Link>
            <Link
              to="/sync"
              className={`btn btn-outline btn-icon sync-nav-btn ${sync.status === 'synced' ? 'is-connected' : ''}`}
              aria-label="Đồng bộ đa thiết bị"
              title={sync.status === 'synced' ? 'Đã đồng bộ' : 'Đồng bộ đa thiết bị'}
            >
              <Cloud className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <nav className="mobile-tabbar" aria-label="Điều hướng di động">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `mobile-tab ${isActive ? 'is-active' : ''}`}
            >
              <Icon className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </>
  );
}

export function Footer() {
  const sync = useCloudSync();
  return (
    <footer className="app-footer">
      <div className="app-container footer-inner">
        <span>Voca — Học từ vựng mỗi ngày, nhớ lâu hơn.</span>
        <span>
          {sync.status === 'synced'
            ? 'Tiến độ được đồng bộ trên mọi thiết bị của bạn.'
            : 'Tiến độ được lưu an toàn trên thiết bị của bạn.'}
        </span>
      </div>
    </footer>
  );
}
