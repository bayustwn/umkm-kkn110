import type { ReactNode, Ref } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

interface SiteLayoutProps {
  children: ReactNode;
  pageRef?: Ref<HTMLDivElement>;
  className?: string;
  footerReveal?: boolean;
  navbarTheme?: 'light' | 'dark';
  navbarAnimated?: boolean;
}

export default function SiteLayout({
  children,
  pageRef,
  className = '',
  footerReveal = false,
  navbarTheme,
  navbarAnimated = false,
}: SiteLayoutProps) {
  return (
    <div
      ref={pageRef}
      className={`site-shell relative flex min-h-screen flex-col overflow-x-clip bg-site-surface font-site text-site-ink antialiased ${className}`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-site-navy focus:px-5 focus:py-3 focus:text-sm focus:font-bold focus:text-white focus:shadow-lg"
      >
        Lewati ke konten utama
      </a>
      <Navbar theme={navbarTheme} animated={navbarAnimated} />
      {children}
      <Footer reveal={footerReveal} />
    </div>
  );
}
