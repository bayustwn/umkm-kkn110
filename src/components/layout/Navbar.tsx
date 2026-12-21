import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRightIcon, CloseIcon, MenuIcon } from '@/components/icons';
import { SITE_CONTAINER_CLASS } from '@/components/site/styles';
import { useFocusTrap } from '@/hooks/useFocusTrap';

const NAV_LINKS = [
  { to: '/', label: 'Beranda' },
  { to: '/berita', label: 'Berita' },
  { to: '/umkm', label: 'UMKM' },
] as const;

const MOBILE_ITEM_DELAYS = ['0.08s', '0.14s', '0.2s', '0.26s'];

function isActivePath(pathname: string, to: string): boolean {
  if (to === '/') return pathname === '/';
  return pathname === to || pathname.startsWith(`${to}/`);
}

interface NavbarProps {
  theme?: 'light' | 'dark';
  animated?: boolean;
}

export default function Navbar({ theme = 'light', animated = false }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { pathname } = useLocation();
  const menuRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const closeMenu = () => setIsOpen(false);
  const isDark = theme === 'dark';

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useFocusTrap(menuRef, {
    active: isOpen,
    onEscape: closeMenu,
    initialFocusRef: closeButtonRef,
  });

  const navLinkClass = (active: boolean) =>
    `relative py-1.5 text-[15px] font-semibold transition-colors after:absolute after:-bottom-[3px] after:inset-x-0 after:h-0.5 after:rounded-sm after:content-[''] ${
      isDark
        ? active
          ? 'text-white after:bg-white'
          : 'text-white/82 after:hidden hover:text-white'
        : active
          ? 'text-site-blue-500 after:bg-site-blue-500'
          : 'text-site-slate-strong after:hidden hover:text-site-blue-500'
    }`;

  const navCtaClass =
    'inline-flex h-11 items-center justify-center gap-2.5 rounded-full bg-site-blue-500 px-5 text-sm leading-none font-bold whitespace-nowrap text-white transition-[filter,transform] duration-200 [&_svg]:h-[18px] [&_svg]:w-[18px] [&_svg]:shrink-0 motion-safe:hover:-translate-y-0.5 motion-safe:hover:brightness-[0.92] motion-safe:active:translate-y-0';

  const mobileItemMotionClass =
    'motion-safe:transition-[opacity,transform] motion-safe:duration-[350ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]';

  return (
    <>
      <header
        className={`sticky top-0 z-40 py-3 below-960:py-2.5 below-640:py-2 ${
          animated ? 'motion-safe:animate-hp-fade-down' : ''
        }`}
      >
        <div
          className={`${SITE_CONTAINER_CLASS} flex h-[72px] items-center justify-between rounded-full border px-[22px] transition-[background-color,border-color,box-shadow,backdrop-filter] duration-[250ms] below-960:h-16 below-960:px-[18px] below-640:h-[58px] below-640:px-4 ${
            isScrolled
              ? isDark
                ? 'border-white/16 bg-site-navy/90 shadow-[0_16px_38px_-28px_--alpha(var(--color-black)/55%)] backdrop-blur-[14px]'
                : 'border-site-line bg-white/94 shadow-[0_16px_38px_-28px_--alpha(var(--color-site-navy)/40%)] backdrop-blur-[14px]'
              : 'border-transparent bg-transparent shadow-none'
          }`}
        >
          <Link to="/" onClick={closeMenu} aria-label="Kembali ke beranda" className="inline-flex shrink-0">
            <img
              src={isDark ? '/icons/logo.svg' : '/icons/logo-black.svg'}
              alt="UMKM Manukan Wetan"
              width={112}
              height={42}
              className="block h-10 w-auto below-960:h-[34px] below-640:h-8"
            />
          </Link>

          <nav className="hidden items-center gap-8 above-961:flex" aria-label="Navigasi utama">
            {NAV_LINKS.map((item) => {
              const isActive = isActivePath(pathname, item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={navLinkClass(isActive)}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link to="/register" className={navCtaClass}>
              Registrasi UMKM
              <ArrowRightIcon />
            </Link>
          </nav>

          <button
            type="button"
            className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition-colors above-961:hidden below-640:h-[38px] below-640:w-[38px] [&_svg]:h-[21px] [&_svg]:w-[21px] ${
              isDark
                ? 'border-white/32 bg-white/8 text-white'
                : 'border-site-line bg-white text-site-navy'
            }`}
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
        ref={menuRef}
        id="site-mobile-menu"
        className={`fixed inset-0 z-[60] flex items-center justify-center bg-site-navy px-6 py-8 text-white transition-[transform,opacity,visibility] duration-300 motion-reduce:transition-none ${
          isOpen ? 'visible translate-x-0 opacity-100' : 'invisible translate-x-full opacity-0'
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Menu navigasi"
        aria-hidden={!isOpen}
      >
        <button
          ref={closeButtonRef}
          type="button"
          className="absolute top-5 right-5 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/28 bg-transparent text-white [&_svg]:h-[22px] [&_svg]:w-[22px]"
          onClick={closeMenu}
          aria-label="Tutup menu"
        >
          <CloseIcon />
        </button>

        <nav className="flex flex-col items-center gap-7" aria-label="Navigasi seluler">
          {NAV_LINKS.map((item, index) => {
            const isActive = isActivePath(pathname, item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={closeMenu}
                className={`text-[22px] font-bold text-white/82 hover:text-white ${mobileItemMotionClass} ${
                  isActive ? 'text-white' : ''
                } ${isOpen ? 'translate-y-0 opacity-100' : 'translate-y-0 opacity-100 motion-safe:translate-y-3.5 motion-safe:opacity-0'}`}
                style={{ transitionDelay: MOBILE_ITEM_DELAYS[index] }}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            to="/register"
            onClick={closeMenu}
            className={`${navCtaClass} mt-2 h-[50px] ${mobileItemMotionClass} ${
              isOpen ? 'translate-y-0 opacity-100' : 'translate-y-0 opacity-100 motion-safe:translate-y-3.5 motion-safe:opacity-0'
            }`}
            style={{ transitionDelay: MOBILE_ITEM_DELAYS[NAV_LINKS.length] }}
          >
            Registrasi UMKM
            <ArrowRightIcon />
          </Link>
        </nav>
      </div>
    </>
  );
}
