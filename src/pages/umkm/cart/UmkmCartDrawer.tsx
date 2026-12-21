import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react';
import { StoreIcon, WhatsAppIcon } from '@/components/icons';
import ResponsiveImage from '@/components/site/ResponsiveImage';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { formatRupiah } from '@/utils/formatRupiah';
import { MAX_CART_QUANTITY, type UmkmCartItem } from '@/utils/umkmCart';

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

  useFocusTrap(panelRef, {
    active: true,
    onEscape: onClose,
    initialFocusRef: closeButtonRef,
  });

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="site-cart-layer fixed inset-0 z-[70] flex justify-end overflow-hidden font-site antialiased"
      role="dialog"
      aria-modal="true"
      aria-labelledby="umkm-cart-title"
    >
      <div
        className="absolute inset-0 bg-site-navy/45 backdrop-blur-[2px] motion-safe:animate-cart-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        ref={panelRef}
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-[-24px_0_70px_-24px_--alpha(var(--color-site-navy)/45%)] motion-safe:animate-cart-slide-in sm:rounded-l-[28px]"
      >
        <header className="flex items-center gap-3 border-b border-site-line px-5 py-4">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-site-blue-50 text-site-blue-500">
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
            onClick={onClose}
            aria-label="Tutup keranjang"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-site-line bg-white text-site-slate transition hover:border-site-blue-400 hover:bg-site-blue-50 hover:text-site-navy"
          >
            <X size={18} strokeWidth={2.4} aria-hidden="true" />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-site-blue-50 text-site-blue-400">
              <ShoppingCart size={28} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-base font-extrabold text-site-navy">
              Keranjang masih kosong
            </h3>
            <p className="mt-1.5 max-w-[260px] text-[13px] leading-relaxed text-site-slate">
              Tambahkan produk dari {umkmName} untuk mulai memesan.
            </p>
            <button
              type="button"
              onClick={onBrowseProducts}
              className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-site-blue-500 px-5 text-[13px] font-bold text-white transition hover:bg-site-blue-600 active:scale-[0.98]"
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
                  className="flex gap-3 rounded-2xl border border-site-line bg-site-blue-50/40 p-3"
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
                        className="-mt-1 -mr-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-site-muted transition hover:bg-site-red-soft hover:text-site-red"
                      >
                        <Trash2 size={15} strokeWidth={2.2} aria-hidden="true" />
                      </button>
                    </div>

                    <p className="mt-0.5 text-xs font-medium text-site-slate">
                      {formatRupiah(item.price)} / item
                    </p>

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div className="inline-flex h-8 items-center rounded-full border border-site-line bg-white">
                        <button
                          type="button"
                          onClick={() => onDecrement(item.productId)}
                          disabled={item.quantity <= 1}
                          aria-label={`Kurangi jumlah ${item.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-site-navy transition hover:bg-site-blue-50 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent"
                        >
                          <Minus size={13} strokeWidth={2.6} aria-hidden="true" />
                        </button>
                        <span
                          className="min-w-6 text-center text-[13px] font-extrabold text-site-navy"
                          aria-live="polite"
                        >
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onIncrement(item.productId)}
                          disabled={item.quantity >= MAX_CART_QUANTITY}
                          aria-label={`Tambah jumlah ${item.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-site-navy transition hover:bg-site-blue-50 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent"
                        >
                          <Plus size={13} strokeWidth={2.6} aria-hidden="true" />
                        </button>
                      </div>

                      <div className="text-sm font-extrabold tracking-[-0.01em] text-site-blue-600">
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
                <div className="text-right text-xl font-extrabold tracking-[-0.02em] text-site-blue-600">
                  {formatRupiah(totalPrice)}
                </div>
              </div>

              <a
                href={checkoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3.5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-site-blue-500 px-4 text-sm font-bold text-white transition hover:bg-site-blue-600 active:scale-[0.99]"
              >
                <WhatsAppIcon className="h-[18px] w-[18px]" />
                Beli via WhatsApp
              </a>
              <p className="mt-2.5 text-center text-[11.5px] leading-relaxed text-site-muted">
                Pesanan diteruskan ke WhatsApp {umkmName}.
              </p>
            </footer>
          </>
        )}
      </aside>
    </div>,
    document.body,
  );
}
