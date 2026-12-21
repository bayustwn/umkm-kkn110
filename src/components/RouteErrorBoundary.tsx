import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  SITE_BUTTON_OUTLINE_CLASS,
  SITE_BUTTON_PRIMARY_CLASS,
} from '@/components/site/styles';

interface ErrorBoundaryProps {
  children: ReactNode;
  resetKey: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Terjadi kesalahan saat merender halaman:', error, info);
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="site-shell flex min-h-screen flex-col items-center justify-center bg-site-surface px-6 py-16 font-site text-site-ink">
        <main
          id="main-content"
          tabIndex={-1}
          className="w-full max-w-md rounded-3xl border border-site-line bg-white p-8 text-center shadow-[0_30px_60px_-40px_--alpha(var(--color-site-navy)/45%)] outline-none"
        >
          <p className="text-[11px] leading-[1.4] font-extrabold tracking-[0.14em] text-site-blue-600 uppercase">
            Terjadi Kesalahan
          </p>
          <h1 className="mt-3 text-2xl leading-tight font-extrabold tracking-[-0.02em] text-site-navy">
            Halaman tidak dapat ditampilkan
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-site-slate">
            Maaf, terjadi kendala saat memuat halaman ini. Coba muat ulang halaman atau kembali ke
            beranda.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className={`${SITE_BUTTON_PRIMARY_CLASS} h-11 px-5 text-sm`}
            >
              Muat Ulang Halaman
            </button>
            <Link to="/" className={`${SITE_BUTTON_OUTLINE_CLASS} h-11 px-5 text-sm`}>
              Kembali ke Beranda
            </Link>
          </div>
        </main>
      </div>
    );
  }
}

export default function RouteErrorBoundary({ children }: { children: ReactNode }) {
  const location = useLocation();

  return (
    <ErrorBoundary resetKey={location.key}>
      {children}
    </ErrorBoundary>
  );
}
