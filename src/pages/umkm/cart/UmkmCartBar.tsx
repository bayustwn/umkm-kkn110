import { createPortal } from 'react-dom';
import { ShoppingCart } from 'lucide-react';
import { WhatsAppIcon } from '@/components/icons';
import { formatRupiah } from '@/utils/formatRupiah';

interface UmkmCartBarProps {
  totalItems: number;
  totalPrice: number;
  checkoutUrl: string;
  onOpenCart: () => void;
}

export default function UmkmCartBar({
  totalItems,
  totalPrice,
  checkoutUrl,
  onOpenCart,
}: UmkmCartBarProps) {
  if (typeof document === 'undefined') return null;

  const badgeLabel = totalItems > 99 ? '99+' : String(totalItems);

  return createPortal(
    <div className="site-cart-layer pointer-events-none fixed inset-x-0 bottom-0 z-[45] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] font-site antialiased sm:px-5 sm:pb-5">
      <div className="pointer-events-auto mx-auto flex max-w-[680px] items-center gap-2.5 rounded-2xl border border-white/10 bg-site-navy p-2.5 text-white shadow-[0_20px_50px_-15px_--alpha(var(--color-site-navy)/70%)] motion-safe:animate-site-panel-in sm:gap-3 sm:rounded-[22px] sm:p-3">
        <button
          type="button"
          onClick={onOpenCart}
          aria-label={`Buka keranjang, ${totalItems} item`}
          className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/15 active:scale-[0.97]"
        >
          <ShoppingCart size={19} strokeWidth={2.3} aria-hidden="true" />
          <span className="absolute -top-1.5 -right-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-site-gold px-1 text-[11px] leading-none font-extrabold text-site-navy shadow-sm">
            {badgeLabel}
          </span>
        </button>

        <div className="min-w-0 flex-1">
          <div className="text-[10.5px] leading-tight font-semibold tracking-[0.12em] text-white/55 uppercase">
            {totalItems} item
          </div>
          <div className="mt-0.5 truncate text-[15px] leading-tight font-extrabold tracking-[-0.01em] sm:text-base">
            {formatRupiah(totalPrice)}
          </div>
        </div>

        <a
          href={checkoutUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-site-blue-500 px-4 text-[13px] font-bold text-white transition hover:bg-site-blue-600 active:scale-[0.98] sm:px-5"
        >
          <WhatsAppIcon className="h-4 w-4" />
          Beli
        </a>
      </div>
    </div>,
    document.body,
  );
}
