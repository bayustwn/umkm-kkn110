import { Link } from 'react-router-dom';
import type { UmkmDashboardItem } from '@/types';
import { formatRupiah } from '@/utils/formatRupiah';
import AnimatedNumber from './AnimatedNumber';
import HeroStats, { type HeroStat } from './HeroStats';
import { ArrowRightIcon, MapPinIcon, StoreIcon } from '@/components/icons';
import ResponsiveImage from '@/components/site/ResponsiveImage';
import { SITE_MARK_CLASS, SITE_BUTTON_PRIMARY_CLASS, SITE_BUTTON_OUTLINE_CLASS } from '@/components/site/styles';

interface HeroSectionProps {
  stats: HeroStat[];
  statsLoading: boolean;
  featuredUmkm?: UmkmDashboardItem;
  onExplore: () => void;
}

export default function HeroSection({
  stats,
  statsLoading,
  featuredUmkm,
  onExplore,
}: HeroSectionProps) {
  const floatImage = featuredUmkm?.image || '/images/manukan.jpg';
  const floatName = featuredUmkm?.name ?? 'UMKM Lokal';
  const floatPrice =
    featuredUmkm && featuredUmkm.lowestPrice !== null
      ? formatRupiah(featuredUmkm.lowestPrice)
      : 'Manukan Wetan';
  const floatLabel = featuredUmkm?.category?.name ?? 'UMKM Pilihan';
  const umkmTotal = stats[0]?.value ?? 0;

  return (
    <section className="relative z-[2] grid grid-cols-[1.12fr_0.88fr] items-center gap-16 py-11 below-1180:gap-11 below-960:grid-cols-1 below-960:gap-[52px] below-960:py-7 below-960:pb-14 below-640:gap-11 below-640:pt-[22px] below-640:pb-[50px]">
      <div className="below-960:max-w-[640px]">
        <h1
          className="text-[60px] leading-[1.09] font-extrabold tracking-[-0.035em] text-site-navy motion-safe:animate-hp-rise below-1180:text-[50px] below-640:text-[40px] below-640:tracking-[-0.03em] below-380:text-[35px]"
          style={{ animationDelay: '80ms' }}
        >
          Temukan UMKM <span className={SITE_MARK_CLASS}>terbaik</span> di Manukan Wetan.
        </h1>
        <p
          className="mt-[22px] max-w-[520px] text-[17.5px] leading-[1.72] text-site-slate motion-safe:animate-hp-rise below-640:mt-[18px] below-640:text-base below-640:leading-[1.68]"
          style={{ animationDelay: '180ms' }}
        >
          Dukung ekonomi lokal dengan mengenal dan menggunakan produk serta layanan dari para
          pelaku usaha kecil menengah di sekitar Anda.
        </p>
        <div
          className="mt-[34px] flex items-center gap-3.5 motion-safe:animate-hp-rise below-640:mt-7 below-640:flex-wrap below-640:gap-3"
          style={{ animationDelay: '280ms' }}
        >
          <button
            type="button"
            onClick={onExplore}
            className={`${SITE_BUTTON_PRIMARY_CLASS} h-[54px] px-[26px] below-640:h-[50px] below-640:px-[21px] below-640:text-sm`}
          >
            Jelajahi UMKM
            <ArrowRightIcon />
          </button>
          <Link
            to="/register"
            className={`${SITE_BUTTON_OUTLINE_CLASS} h-[54px] px-[26px] below-640:h-[50px] below-640:px-[21px] below-640:text-sm`}
          >
            <StoreIcon />
            Daftarkan Usaha
          </Link>
        </div>

        <HeroStats stats={stats} loading={statsLoading} />
      </div>

      <div className="relative h-[572px] below-1180:h-[500px] below-960:mx-auto below-960:h-[500px] below-960:w-full below-960:max-w-[620px] below-640:h-[400px] below-380:h-[360px]">
        <div
          className="absolute -top-7 -left-[42px] z-0 h-28 w-28 rounded-[28px] bg-[radial-gradient(--alpha(var(--color-site-blue-500)/34%)_2px,transparent_2px)] bg-[length:14px_14px] motion-safe:animate-hp-blob-dot below-960:left-[-18px] below-640:-top-[18px] below-640:-left-[18px] below-640:h-[84px] below-640:w-[84px] below-640:rounded-[22px] below-640:bg-[length:12px_12px]"
          aria-hidden="true"
        />
        <div
          className="absolute -right-[46px] -bottom-9 z-0 h-[170px] w-[170px] rounded-full border-[26px] border-site-blue-500/12 motion-safe:animate-hp-ring-in below-1310:-right-4 below-1180:-bottom-7 below-640:-right-4 below-640:-bottom-6 below-640:h-[130px] below-640:w-[130px] below-640:border-[20px]"
          aria-hidden="true"
        />
        <div className="absolute inset-0 overflow-hidden rounded-[34px] border-[8px] border-white bg-site-navy motion-safe:animate-hp-photo-in after:absolute after:inset-0 after:bg-[linear-gradient(180deg,--alpha(var(--color-site-navy)/3%)_30%,--alpha(var(--color-site-navy)/62%)_100%)] after:content-[''] below-640:rounded-[26px] below-640:border-[6px]">
          <img
            src="/images/manukan.jpg"
            alt="Kelurahan Manukan Wetan"
            width={1600}
            height={1200}
            decoding="async"
            fetchPriority="high"
            className="h-full w-full object-cover object-[center_62%] [filter:saturate(0.92)_contrast(1.02)] motion-safe:animate-hp-photo-zoom"
          />
          <div
            className="absolute top-[26px] left-[26px] z-[2] inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-[9px] text-[12.5px] font-bold text-site-navy motion-safe:animate-hp-pop below-640:top-4 below-640:left-4 below-640:px-3 below-640:py-2 below-640:text-[11.5px] [&_svg]:h-3.5 [&_svg]:w-3.5 [&_svg]:text-site-blue-500"
            style={{ animationDelay: '550ms' }}
          >
            <MapPinIcon />
            Manukan Wetan, Surabaya
          </div>
        </div>

        <div className="absolute -left-[34px] bottom-11 z-[3] flex items-center gap-[13px] rounded-[20px] border border-site-line-strong bg-white px-5 py-4 pl-4 motion-safe:animate-hp-float-stat below-1180:left-[-18px] below-640:-bottom-[18px] below-640:-left-2 below-640:gap-2.5 below-640:py-3 below-640:pr-4 below-640:pl-3">
          <div className="flex h-[46px] w-[46px] items-center justify-center rounded-[14px] bg-site-blue-100 text-site-blue-500 below-640:h-[38px] below-640:w-[38px] below-640:rounded-xl [&_svg]:h-[22px] [&_svg]:w-[22px] below-640:[&_svg]:h-[19px] below-640:[&_svg]:w-[19px]">
            <StoreIcon />
          </div>
          <div>
            <div className="text-2xl leading-[1.1] font-extrabold tracking-[-0.03em] text-site-navy below-640:text-xl">
              <AnimatedNumber value={umkmTotal} loading={statsLoading} />
            </div>
            <div className="mt-0.5 text-xs font-semibold text-site-slate below-640:text-[11px]">
              UMKM Terdaftar
            </div>
          </div>
        </div>

        <div className="absolute top-[84px] -right-[22px] z-[3] flex items-center gap-[11px] rounded-[20px] border border-site-line-strong bg-white py-2.5 pr-4 pl-2.5 motion-safe:animate-hp-float-prod below-1180:-right-2.5 below-640:top-[60px] below-640:-right-2 below-640:gap-[9px] below-640:py-2 below-640:pr-3 below-640:pl-2 below-380:hidden">
          <ResponsiveImage
            src={floatImage}
            alt={floatName}
            widths={[96, 144, 192]}
            sizes="46px"
            fallbackWidth={1600}
            fallbackHeight={1200}
            className="h-[46px] w-[46px] shrink-0 rounded-[13px] object-cover below-640:h-[38px] below-640:w-[38px] below-640:rounded-[11px]"
          />
          <div className="min-w-0">
            <div className="max-w-[130px] truncate text-[13px] font-extrabold text-site-navy below-640:max-w-24 below-640:text-xs">
              {floatName}
            </div>
            <div className="mt-0.5 text-xs font-bold text-site-blue-500 below-640:text-[11px]">
              {floatPrice}
            </div>
            <div className="mt-0.5 text-[10px] font-extrabold tracking-[0.04em] text-site-gold-ink">
              {floatLabel}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
