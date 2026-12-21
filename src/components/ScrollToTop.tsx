import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

const MAIN_SELECTOR = '#main-content, #admin-main-content';

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  const previousPathnameRef = useRef(pathname);

  useEffect(() => {
    if (hash) return;
    window.scrollTo({
      top: 0,
      behavior: 'auto',
    });
  }, [pathname, hash]);

  // Pindahkan fokus ke konten utama setelah navigasi agar pembaca layar
  // langsung membacakan halaman baru.
  useEffect(() => {
    if (previousPathnameRef.current === pathname) return;
    previousPathnameRef.current = pathname;
    if (hash) return;

    const focusMain = () => {
      const main = document.querySelector<HTMLElement>(MAIN_SELECTOR);
      if (!main) return false;
      main.focus({ preventScroll: true });
      return true;
    };

    if (focusMain()) return;

    const root = document.getElementById('root');
    if (!root) return;

    const observer = new MutationObserver(() => {
      if (focusMain()) observer.disconnect();
    });
    observer.observe(root, { childList: true, subtree: true });
    const timeoutId = window.setTimeout(() => observer.disconnect(), 3000);

    return () => {
      observer.disconnect();
      window.clearTimeout(timeoutId);
    };
  }, [pathname, hash]);

  return null;
};

export default ScrollToTop;
