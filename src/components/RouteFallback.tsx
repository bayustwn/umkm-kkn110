import { LoaderCircle } from 'lucide-react';

export default function RouteFallback() {
  return (
    <div
      className="flex min-h-screen items-center justify-center bg-site-surface px-6 font-site text-site-ink"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-3 rounded-2xl border border-site-line bg-white px-5 py-4 shadow-[0_24px_54px_-36px_--alpha(var(--color-site-navy)/45%)]">
        <LoaderCircle
          className="h-5 w-5 shrink-0 animate-spin text-site-blue-500 motion-reduce:[animation-duration:2.4s]"
          aria-hidden="true"
        />
        <span className="text-sm leading-[1.4] font-bold text-site-navy">Memuat halaman...</span>
      </div>
    </div>
  );
}
