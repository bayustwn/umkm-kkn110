import { Link } from 'react-router-dom';
import { formatRupiah } from '@/utils/formatRupiah';
import { revealDelay } from '@/utils/reveal';
import { ArrowUpRightIcon, HeartIcon, MapPinIcon, StoreIcon } from '@/components/icons';
import ResponsiveImage from './ResponsiveImage';

export interface UmkmCardData {
  id: string;
  name: string;
  image: string | null;
  address: string;
  description?: string | null;
  category?: string | null;
  productCount: number;
  lowestPrice: number | null | undefined;
}

interface UmkmCardProps {
  umkm: UmkmCardData;
  variant?: 'home' | 'directory';
  delayMs?: number;
}

const MINI_TAG_CLASS =
  'inline-flex max-w-full items-center gap-[5px] truncate rounded-full bg-site-blue-50 px-2.5 py-[5px] text-[11.5px] leading-[1.35] font-bold whitespace-nowrap text-site-slate';

export default function UmkmCard({ umkm, variant = 'directory', delayMs = 0 }: UmkmCardProps) {
  const isHome = variant === 'home';
  const description = umkm.description?.trim();
  const hasPrice = umkm.lowestPrice !== null && umkm.lowestPrice !== undefined;

  return (
    <Link
      to={`/umkm/${umkm.id}`}
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-3xl border border-site-line bg-white transition-[border-color,transform] duration-[250ms] hover:border-site-line-hover motion-safe:hover:-translate-y-[5px]"
      data-reveal
      style={revealDelay(delayMs)}
      aria-label={`Lihat detail UMKM ${umkm.name}`}
    >
      <div
        className={`relative overflow-hidden bg-site-placeholder ${
          isHome
            ? 'h-[188px] below-640:h-[168px] below-520:h-[196px]'
            : 'h-[188px]'
        }`}
      >
        {umkm.image ? (
          <ResponsiveImage
            src={umkm.image}
            alt={umkm.name}
            widths={[320, 480, 800]}
            sizes="(max-width: 520px) 92vw, (max-width: 1120px) 45vw, 300px"
            className="h-full w-full object-cover transition-transform duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-[1.06]"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-[12.5px] font-semibold text-site-muted">
            Belum ada foto
          </span>
        )}

        {umkm.category && (
          <span
            className={`absolute top-3.5 left-3.5 truncate rounded-full py-[7px] px-3 leading-[1.2] font-extrabold text-site-blue-700 ${
              isHome
                ? 'max-w-[calc(100%-68px)] bg-white text-[11.5px]'
                : 'max-w-[calc(100%-28px)] bg-white/95 text-[11px] tracking-[0.02em]'
            }`}
          >
            {umkm.category}
          </span>
        )}

        {isHome && (
          <span
            className="absolute top-3 right-3 flex h-[34px] w-[34px] items-center justify-center rounded-full bg-white/92 text-site-icon transition-[background-color,color,transform] duration-[250ms] group-hover:scale-[1.08] group-hover:bg-white group-hover:text-site-blue-500 [&_svg]:h-4 [&_svg]:w-4 [&_svg]:transition-[fill] [&_svg]:duration-[250ms] group-hover:[&_svg]:fill-current"
            aria-hidden="true"
          >
            <HeartIcon />
          </span>
        )}
      </div>

      <div
        className={`min-w-0 p-[18px] pb-4 ${
          isHome
            ? 'below-640:px-3.5 below-640:pt-4 below-640:pb-3.5'
            : 'flex flex-1 flex-col'
        }`}
      >
        <h3
          className={`truncate text-[17px] leading-[1.35] font-extrabold tracking-[-0.015em] text-site-navy ${
            isHome ? 'below-640:text-[15.5px] below-520:text-[17px]' : ''
          }`}
        >
          {umkm.name}
        </h3>
        <div className="mt-2 flex min-w-0 items-center gap-[7px] text-[12.5px] font-semibold text-site-slate [&_svg]:h-3.5 [&_svg]:w-3.5 [&_svg]:shrink-0 [&_svg]:text-site-blue-400">
          <MapPinIcon />
          <span className="truncate">{umkm.address}</span>
        </div>

        {isHome ? (
          <div className="mt-[13px] flex min-w-0 items-center gap-2">
            <span className={`${MINI_TAG_CLASS} shrink-0`}>{umkm.productCount} produk</span>
            {description && <span className={MINI_TAG_CLASS}>{description}</span>}
          </div>
        ) : (
          <>
            {description && (
              <p className="mt-2.5 line-clamp-2 text-[13.5px] leading-[1.6] text-site-slate">
                {description}
              </p>
            )}
            <div className="mt-3 mb-4 flex flex-wrap gap-2">
              <span className={MINI_TAG_CLASS}>
                <StoreIcon className="h-3 w-3 shrink-0 text-site-blue-500" />
                {umkm.productCount} produk
              </span>
            </div>
          </>
        )}

        <div
          className={`flex items-center justify-between gap-3 border-t border-site-line-soft ${
            isHome ? 'mt-4 pt-3.5' : 'mt-auto pt-4'
          }`}
        >
          <div>
            <div className="text-[11.5px] font-semibold text-site-muted">
              {hasPrice ? 'Mulai dari' : 'Harga'}
            </div>
            <div
              className={`mt-0.5 font-extrabold tracking-[-0.02em] tabular-nums ${
                hasPrice
                  ? `text-[17px] leading-[1.3] text-site-blue-600 ${
                      isHome ? 'below-640:text-[15px] below-520:text-[17px]' : ''
                    }`
                  : `text-sm leading-[1.3] tracking-normal ${
                      isHome ? 'text-site-blue-600' : 'text-site-slate'
                    }`
              }`}
            >
              {hasPrice ? formatRupiah(umkm.lowestPrice) : 'Belum ada produk'}
            </div>
          </div>
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-site-blue-500 text-white transition-[background-color,transform] duration-200 group-hover:bg-site-blue-600 motion-safe:group-hover:scale-[1.06] [&_svg]:h-[17px] [&_svg]:w-[17px] ${
              isHome ? 'below-640:h-9 below-640:w-9' : ''
            }`}
            aria-hidden="true"
          >
            <ArrowUpRightIcon />
          </span>
        </div>
      </div>
    </Link>
  );
}
