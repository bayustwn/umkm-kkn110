import { useCallback, useEffect, useRef, useState, type TransitionEvent } from 'react';
import { createPortal } from 'react-dom';
import { ShoppingCart, Trash2, X } from 'lucide-react';
import { StoreIcon, WhatsAppIcon } from '@/components/icons';
import ResponsiveImage from '@/components/site/ResponsiveImage';
import { SITE_BUTTON_PRIMARY_CLASS, SITE_ICON_BUTTON_CLASS } from '@/components/site/styles';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { formatRupiah } from '@/utils/formatRupiah';
import { prefersReducedMotion } from '@/utils/motion';
import type { UmkmCartItem } from '@/utils/umkmCart';
import UmkmQuantityStepper from './UmkmQuantityStepper';

const CLOSE_FALLBACK_MS = 360;

interface UmkmCartDrawerProps {
  umkmName: string;
  items: UmkmCartItem[];
  totalItems: number;
  totalPrice: number;
  checkoutUrl: string;
  onIncrement: (productId: string) => void;
  onDecrement: (productId: string) => void;
  onRemove: (productId: string) => void;
  onBrowseProducts: () => void;
  onClose: () => void;
}

export default function UmkmCartDrawer({
  umkmName,
  items,
  totalItems,
  totalPrice,
  checkoutUrl,
  onIncrement,
  onDecrement,
  onRemove,
  onBrowseProducts,
  onClose,
}: UmkmCartDrawerProps) {
  const panelRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const browseAfterCloseRef = useRef(false);
  const [isOpen, setIsOpen] = useState(() => prefersReducedMotion());
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const frame = window.requestAnimationFrame(() => setIsOpen(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const finishClose = useCallback(() => {
    onClose();
    if (browseAfterCloseRef.current) {
      browseAfterCloseRef.current = false;
      window.setTimeout(onBrowseProducts, 0);
    }
  }, [onClose, onBrowseProducts]);

  const requestClose = useCallback(() => {
    if (isClosing) return;
    if (prefersReducedMotion()) {
      finishClose();
      return;
    }
    setIsClosing(true);
    setIsOpen(false);
  }, [isClosing, finishClose]);

  useEffect(() => {
    if (!isClosing) return;
    const timer = window.setTimeout(finishClose, CLOSE_FALLBACK_MS);
    return () => window.clearTimeout(timer);
  }, [isClosing, finishClose]);

  useFocusTrap(panelRef, {
    active: true,
    onEscape: requestClose,
    initialFocusRef: closeButtonRef,
  });

  const handlePanelTransitionEnd = (event: TransitionEvent<HTMLElement>) => {
    if (isClosing && event.target === event.currentTarget && event.propertyName === 'transform') {
      finishClose();
    }
  };

  const handleBrowseProducts = () => {
    browseAfterCloseRef.current = true;
    requestClose();
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="site-cart-layer fixed inset-0 z-[70] flex items-end justify-end overflow-clip font-site antialiased sm:items-stretch"
      role="dialog"
      aria-modal="true"
      aria-labelledby="umkm-cart-title"
    >
      <div
        className="site-cart-backdrop absolute inset-0 bg-site-navy/45 backdrop-blur-[2px]"
        data-open={isOpen ? 'true' : 'false'}
        onClick={requestClose}
        aria-hidden="true"
      />

      <aside
        ref={panelRef}
        onTransitionEnd={handlePanelTransitionEnd}
        data-open={isOpen ? 'true' : 'false'}
        className={`site-cart-panel relative z-10 flex max-h-[88vh] w-full max-w-md flex-col rounded-t-[28px] bg-white shadow-[0_-24px_70px_-24px_--alpha(var(--color-site-navy)/45%)] sm:h-full sm:max-h-none sm:rounded-tr-none sm:rounded-l-[28px] sm:shadow-[-24px_0_70px_-24px_--alpha(var(--color-site-navy)/45%)] ${
          isClosing ? 'pointer-events-none' : ''
        }`}
      >
        <div
          className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-site-line-strong sm:hidden"
          aria-hidden="true"
        />
        <header className="flex items-center gap-3 border-b border-site-line px-5 pt-3 pb-4 sm:py-4">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-site-blue-50 text-site-blue-500">
            <ShoppingCart size={19} strokeWidth={2.3} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2
              id="umkm-cart-title"
              className="text-[17px] leading-tight font-extrabold tracking-[-0.01em] text-site-navy"
            >
              Keranjang
            </h2>
            <p className="mt-0.5 truncate text-xs font-medium text-site-slate">{umkmName}</p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={requestClose}
            aria-label="Tutup keranjang"
            className={SITE_ICON_BUTTON_CLASS}
          >
            <X size={18} strokeWidth={2.4} aria-hidden="true" />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-site-blue-50 text-site-blue-400">
              <ShoppingCart size={28} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-base font-extrabold text-site-navy">
              Keranjang masih kosong
            </h3>
            <p className="mt-1.5 max-w-[260px] text-[13px] leading-relaxed text-site-slate">
              Pilih produk dari {umkmName} untuk mulai memesan.
            </p>
            <button
              type="button"
              onClick={handleBrowseProducts}
              className={`${SITE_BUTTON_PRIMARY_CLASS} mt-5 h-11 px-5`}
            >
              Lihat Produk
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between px-5 pt-4 pb-1">
              <span className="text-[11.5px] font-bold tracking-[0.12em] text-site-muted uppercase">
                {totalItems} item di keranjang
              </span>
            </div>

            <ul className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-3 [scrollbar-color:var(--color-site-line)_transparent] [scrollbar-width:thin] sm:px-5">
              {items.map((item) => (
                <li
                  key={item.productId}
                  className="flex gap-3 rounded-2xl border border-site-line bg-site-blue-25 p-3"
                >
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-site-line bg-site-blue-50">
                    {item.image ? (
                      <ResponsiveImage
                        src={item.image}
                        alt={item.name}
                        widths={[96, 128, 192]}
                        sizes="64px"
                        fallbackWidth={128}
                        fallbackHeight={128}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-site-blue-400">
                        <StoreIcon className="h-6 w-6" />
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="line-clamp-2 text-[13.5px] leading-snug font-bold text-site-navy">
                        {item.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onRemove(item.productId)}
                        aria-label={`Hapus ${item.name} dari keranjang`}
                        className="-mt-1 -mr-1 inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-site-muted transition hover:bg-site-red-soft hover:text-site-red"
                      >
                        <Trash2 size={15} strokeWidth={2.2} aria-hidden="true" />
                      </button>
                    </div>

                    <p className="mt-0.5 text-xs font-medium text-site-slate">
                      {formatRupiah(item.price)} / item
                    </p>

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <UmkmQuantityStepper
                        itemName={item.name}
                        quantity={item.quantity}
                        onDecrement={() => onDecrement(item.productId)}
                        onIncrement={() => onIncrement(item.productId)}
                        min={1}
                      />

                      <div className="text-sm font-extrabold tracking-[-0.01em] tabular-nums text-site-blue-600">
                        {formatRupiah(item.price * item.quantity)}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <footer className="border-t border-site-line bg-white px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <div className="text-[11.5px] font-semibold text-site-slate">Total belanja</div>
                  <div className="mt-0.5 text-[11px] font-medium text-site-muted">
                    {totalItems} item
                  </div>
                </div>
                <div className="text-right text-xl font-extrabold tracking-[-0.02em] tabular-nums text-site-blue-600">
                  {formatRupiah(totalPrice)}
                </div>
              </div>

              <a
                href={checkoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${SITE_BUTTON_PRIMARY_CLASS} mt-3.5 h-12 w-full px-5`}
              >
                <WhatsAppIcon />
                Beli via WhatsApp
              </a>
              <p className="mt-2.5 text-center text-[11.5px] leading-relaxed text-site-muted">
                Pesanan akan dikirim lewat WhatsApp {umkmName}.
              </p>
            </footer>
          </>
        )}
      </aside>
    </div>,
    document.body,
  );
}
