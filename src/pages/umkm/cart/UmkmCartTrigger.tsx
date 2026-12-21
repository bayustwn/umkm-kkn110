import { ShoppingCart } from 'lucide-react';

interface UmkmCartTriggerProps {
  count: number;
  onClick: () => void;
}

export default function UmkmCartTrigger({ count, onClick }: UmkmCartTriggerProps) {
  const badgeLabel = count > 99 ? '99+' : String(count);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={count > 0 ? `Buka keranjang, ${count} item` : 'Buka keranjang'}
      className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-site-line bg-white px-3.5 text-[13px] font-bold text-site-navy shadow-[0_10px_24px_-18px_--alpha(var(--color-site-navy)/55%)] transition hover:border-site-blue-400 hover:bg-site-blue-50 motion-safe:active:scale-[0.98]"
    >
      <ShoppingCart size={17} strokeWidth={2.2} className="text-site-blue-500" aria-hidden="true" />
      <span className="hidden sm:inline">Keranjang</span>
      <span
        className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] leading-none font-extrabold ${
          count > 0 ? 'bg-site-blue-500 text-white' : 'bg-site-blue-100 text-site-blue-600'
        }`}
      >
        {badgeLabel}
      </span>
    </button>
  );
}
