import { Plus, ShoppingCart } from 'lucide-react';
import type { UmkmProduct } from '@/types';
import { StoreIcon } from '@/components/icons';
import ResponsiveImage from '@/components/site/ResponsiveImage';
import { formatRupiah } from '@/utils/formatRupiah';
import { revealDelay } from '@/utils/reveal';

const ADD_BUTTON_CLASS =
  'ml-auto inline-flex h-[38px] shrink-0 cursor-pointer items-center justify-center gap-[5px] rounded-full border-0 bg-site-blue-500 px-4 text-[12.5px] leading-none font-bold whitespace-nowrap text-white transition-[filter,transform] duration-200 hover:brightness-[0.92] motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 below-640:h-8 below-640:gap-1 below-640:px-[11px] below-640:text-[11.5px] below-420:h-[30px] below-420:px-2.5 [&_svg]:h-[13px] [&_svg]:w-[13px] [&_svg]:shrink-0 below-640:[&_svg]:h-3 below-640:[&_svg]:w-3';

interface UmkmProductCardProps {
  product: UmkmProduct;
  cartQuantity: number;
  onAdd: (product: UmkmProduct) => void;
  delayMs: number;
}

export default function UmkmProductCard({
  product,
  cartQuantity,
  onAdd,
  delayMs,
}: UmkmProductCardProps) {
  const description = product.description?.trim();

  return (
    <article
      className="group flex min-w-0 flex-col overflow-hidden rounded-3xl border border-site-line bg-white transition-[border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-site-line-hover motion-safe:hover:-translate-y-1 below-640:rounded-[20px]"
      data-reveal
      style={revealDelay(delayMs)}
    >
      <div className="relative h-[180px] overflow-hidden bg-site-placeholder below-640:h-[140px]">
        {product.image ? (
          <ResponsiveImage
            src={product.image}
            alt={product.name}
            widths={[240, 360, 540]}
            sizes="(max-width: 900px) 45vw, (max-width: 1180px) 30vw, 270px"
            className="h-full w-full object-cover transition-transform duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-[1.05]"
          />
        ) : (
          <span
            className="flex h-full w-full items-center justify-center text-site-blue-400 [&_svg]:h-[30px] [&_svg]:w-[30px]"
            aria-hidden="true"
          >
            <StoreIcon />
          </span>
        )}
        {cartQuantity > 0 && (
          <span
            className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-site-navy/90 px-2.5 py-1 text-[11px] leading-none font-extrabold text-white shadow-sm"
            title={`${cartQuantity} di keranjang`}
          >
            <ShoppingCart size={12} strokeWidth={2.6} aria-hidden="true" />
            <span className="sr-only">Di keranjang:</span>
            {cartQuantity}
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col px-[18px] pt-4 pb-[18px] below-640:px-3 below-640:pt-3 below-640:pb-3.5">
        <h3 className="line-clamp-2 text-[15.5px] leading-[1.35] font-extrabold tracking-[-0.01em] text-site-navy below-640:text-[13.5px]">
          {product.name}
        </h3>
        {description && (
          <p className="mt-[7px] line-clamp-2 text-[13px] leading-[1.6] text-site-slate below-640:mt-[5px] below-640:text-[12px] below-640:leading-[1.5]">
            {description}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2.5 pt-3.5 below-640:gap-1.5 below-640:pt-3">
          <div>
            <div className="text-[11.5px] font-semibold text-site-muted below-640:text-[10.5px]">
              Harga
            </div>
            <div className="mt-0.5 text-[16.5px] leading-[1.3] font-extrabold tracking-[-0.02em] whitespace-nowrap text-site-blue-600 below-640:text-[13.5px] below-420:text-[12.5px]">
              {formatRupiah(product.price)}
            </div>
          </div>
          <button
            type="button"
            className={ADD_BUTTON_CLASS}
            onClick={() => onAdd(product)}
            aria-label={`Tambah ${product.name} ke keranjang`}
          >
            <Plus size={13} strokeWidth={2.8} aria-hidden="true" />
            Tambah
          </button>
        </div>
      </div>
    </article>
  );
}
