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

  if (variant === 'site') {
    return (
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-site-navy/40 p-6 backdrop-blur-sm"
        role="status"
        aria-live="polite"
      >
        <div className="flex items-center gap-3 rounded-[18px] border border-site-line bg-white px-[22px] py-4 shadow-[0_28px_60px_-30px_rgba(11,37,69,0.55)]">
          <LoaderCircle
            className="h-5 w-5 shrink-0 animate-spin text-site-blue-500 motion-reduce:[animation-duration:2.4s]"
            aria-hidden="true"
          />
          <span className="text-sm leading-[1.4] font-bold text-site-navy">{message}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-lg flex flex-col items-center px-8 py-10 shadow-lg">
        <img src="/icons/loading.svg" alt="Loading" className="w-12 h-12 animate-spin mb-4" />
        <span className="text-lg font-semibold text-gray-700">{message}</span>
      </div>
    </div>
  );
}
