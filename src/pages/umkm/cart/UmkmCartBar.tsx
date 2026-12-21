import type { RefObject } from 'react';
import { createPortal } from 'react-dom';
import { ShoppingCart } from 'lucide-react';
import { WhatsAppIcon } from '@/components/icons';
import { SITE_BUTTON_PRIMARY_CLASS } from '@/components/site/styles';
import { formatRupiah } from '@/utils/formatRupiah';

interface UmkmCartBarProps {
  totalItems: number;
  totalPrice: number;
  checkoutUrl: string;
  onOpenCart: () => void;
  openButtonRef?: RefObject<HTMLButtonElement | null>;
}

export default function UmkmCartBar({
  totalItems,
  totalPrice,
  checkoutUrl,
  onOpenCart,
  openButtonRef,
}: UmkmCartBarProps) {
  if (typeof document === 'undefined') return null;

  return createPortal(
    <div className="site-cart-layer pointer-events-none fixed inset-x-0 bottom-0 z-[45] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] font-site antialiased sm:px-5 sm:pb-5">
      <div className="pointer-events-auto mx-auto flex max-w-[640px] items-center gap-2 rounded-[26px] border border-site-line-strong bg-white p-2 text-site-ink shadow-[0_20px_50px_-22px_--alpha(var(--color-site-navy)/45%)] motion-safe:animate-site-panel-in sm:gap-2.5 sm:rounded-full sm:p-2.5">
        <button
          ref={openButtonRef}
          type="button"
          onClick={onOpenCart}
          aria-label={`Buka keranjang, ${totalItems} item`}
          className="group flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-full py-1 pr-2 pl-1 text-left transition-colors hover:bg-site-blue-50/70"
        >
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-site-blue-50 text-site-blue-500 transition-colors group-hover:bg-site-blue-100">
            <ShoppingCart size={19} strokeWidth={2.3} aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] leading-[1.4] font-bold tracking-[0.1em] text-site-muted uppercase">
              {totalItems} item
            </span>
            <span className="mt-0.5 block truncate text-base leading-tight font-extrabold tracking-[-0.01em] tabular-nums text-site-navy">
              {formatRupiah(totalPrice)}
            </span>
          </span>
        </button>

        <a
          href={checkoutUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Beli via WhatsApp"
          className={`${SITE_BUTTON_PRIMARY_CLASS} h-11 shrink-0 px-5`}
        >
          <WhatsAppIcon />
          Beli
        </a>
      </div>
    </div>,
    document.body,
  );
}
