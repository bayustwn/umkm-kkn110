import { LoaderCircle } from 'lucide-react';

interface LoadingOverlayProps {
  isLoading: boolean;
  message?: string;
  variant?: 'default' | 'site';
}

export default function LoadingOverlay({
  isLoading,
  message = 'Memproses...',
  variant = 'default',
}: LoadingOverlayProps) {
  if (!isLoading) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-site-navy/40 p-6 backdrop-blur-sm"
      role="status"
      aria-live="polite"
    >
      <div
        className={`flex items-center gap-3 border border-site-line bg-white shadow-[0_28px_60px_-30px_--alpha(var(--color-site-navy)/55%)] ${
          variant === 'site'
            ? 'rounded-[18px] px-[22px] py-4'
            : 'rounded-2xl px-6 py-4'
        }`}
      >
        <LoaderCircle
          className="h-5 w-5 shrink-0 animate-spin text-site-blue-500 motion-reduce:[animation-duration:2.4s]"
          aria-hidden="true"
        />
        <span className="text-sm leading-[1.4] font-bold text-site-navy">{message}</span>
      </div>
    </div>
  );
}
