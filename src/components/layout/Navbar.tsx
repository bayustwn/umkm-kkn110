import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRightIcon, CloseIcon, MenuIcon } from '@/components/icons';
import './site-layout.css';

const NAV_LINKS = [
  { to: '/', label: 'Beranda' },
  { to: '/berita', label: 'Berita' },
  { to: '/umkm', label: 'UMKM' },
] as const;

function isActivePath(pathname: string, to: string): boolean {
  if (to === '/') return pathname === '/';
  return pathname === to || pathname.startsWith(`${to}/`);
}

interface NavbarProps {
  theme?: 'light' | 'dark';
  transparent?: boolean;
}

export default function Navbar({ theme = 'light', transparent = false }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { pathname } = useLocation();

  const closeMenu = () => setIsOpen(false);
  const isDark = theme === 'dark';

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const headerClassName = [
    'site-header',
    isDark ? 'site-header--dark' : '',
    transparent ? 'site-header--transparent' : '',
    isScrolled ? 'site-header--scrolled' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <header className={headerClassName}>
        <div className="site-container site-header-inner">
          <Link to="/" onClick={closeMenu} aria-label="Kembali ke beranda" className="site-logo-link">
            <img
              src={isDark ? '/icons/logo.svg' : '/icons/logo-black.svg'}
              alt="UMKM Manukan Wetan"
              className="site-logo"
            />
          </Link>

          <nav className="site-nav" aria-label="Navigasi utama">
            {NAV_LINKS.map((item) => {
              const isActive = isActivePath(pathname, item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`site-nav-link${isActive ? ' is-active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link to="/register" className="site-nav-cta">
              Registrasi UMKM
              <ArrowRightIcon />
            </Link>
          </nav>

          <button
            type="button"
            className="site-nav-burger"
            onClick={() => setIsOpen(true)}
            aria-label="Buka menu"
            aria-expanded={isOpen}
            aria-controls="site-mobile-menu"
          >
            <MenuIcon />
          </button>
        </div>
      </header>

      <div
        id="site-mobile-menu"
        className={`site-mobile-menu${isOpen ? ' open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Menu navigasi"
        aria-hidden={!isOpen}
      >
        <button
          type="button"
          className="site-menu-close"
          onClick={closeMenu}
          aria-label="Tutup menu"
        >
          <CloseIcon />
        </button>

        <nav className="site-mobile-nav" aria-label="Navigasi seluler">
          {NAV_LINKS.map((item) => {
            const isActive = isActivePath(pathname, item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={closeMenu}
                className={`site-mobile-link${isActive ? ' is-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
              </Link>
            );
          })}
          <Link to="/register" onClick={closeMenu} className="site-nav-cta site-mobile-cta">
            Registrasi UMKM
            <ArrowRightIcon />
          </Link>
        </nav>
      </div>
    </>
  );
}
