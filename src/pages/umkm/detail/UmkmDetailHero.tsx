import type { Umkm } from '@/types';
import { MapPinIcon, PhoneIcon, StoreIcon, WhatsAppIcon } from '@/components/icons';
import BackLink from '@/components/site/BackLink';
import PageHero from '@/components/site/PageHero';
import ResponsiveImage from '@/components/site/ResponsiveImage';
import SiteContainer from '@/components/site/SiteContainer';
import { SITE_CHIP_SOFT_CLASS } from '@/components/site/styles';
import { revealDelay } from '@/utils/reveal';

const CONTACT_BUTTON_CLASS =
  'inline-flex h-[52px] cursor-pointer items-center justify-center gap-2.5 rounded-full border-0 bg-site-green px-6 text-[14.5px] leading-none font-bold whitespace-nowrap text-white transition-[filter,transform] duration-200 hover:brightness-[0.93] motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 [&_svg]:h-[18px] [&_svg]:w-[18px] [&_svg]:shrink-0 below-640:h-[50px] below-640:w-full';

const META_ITEM_CLASS =
  'flex items-start gap-[9px] text-sm leading-[1.5] font-semibold text-site-ink [&_svg]:mt-0.5 [&_svg]:h-[17px] [&_svg]:w-[17px] [&_svg]:shrink-0 [&_svg]:text-site-blue-500 [&_span]:min-w-0 [&_span]:[overflow-wrap:anywhere]';

interface UmkmDetailHeroProps {
  umkm: Umkm;
  productCount: number;
  contactUrl: string;
}

export default function UmkmDetailHero({ umkm, productCount, contactUrl }: UmkmDetailHeroProps) {
  return (
    <PageHero mask={40}>
      <SiteContainer className="relative z-[2] pt-[30px] pb-10 below-640:pt-5 below-640:pb-7">
        <BackLink to="/umkm">Kembali ke UMKM</BackLink>

        <div className="mt-[22px] grid grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)] items-center gap-11 below-960:grid-cols-1 below-960:gap-8 below-640:mt-[18px] below-640:gap-6">
          <div className="min-w-0" data-reveal>
            {umkm.category?.name && (
              <span className={SITE_CHIP_SOFT_CLASS}>{umkm.category.name}</span>
            )}
            <h1 className="mt-4 text-[46px] leading-[1.1] font-extrabold tracking-[-0.03em] text-site-navy [overflow-wrap:anywhere] below-1180:text-[41px] below-960:text-[38px] below-640:text-[32px] below-420:text-[28px]">
              {umkm.name}
            </h1>
            {umkm.description && (
              <p className="mt-4 max-w-[560px] text-base leading-[1.7] text-site-slate below-640:text-[14.5px]">
                {umkm.description}
              </p>
            )}

            <div className="mt-[26px] flex flex-col gap-[11px]">
              <div className={META_ITEM_CLASS}>
                <MapPinIcon />
                <span>{umkm.address}</span>
              </div>
              <div className={META_ITEM_CLASS}>
                <StoreIcon />
                <span>{productCount} produk</span>
              </div>
              {umkm.phone && (
                <div className={META_ITEM_CLASS}>
                  <PhoneIcon />
                  <span>{umkm.phone}</span>
                </div>
              )}
            </div>

            <div className="mt-[30px] flex flex-wrap gap-3 below-640:mt-6">
              <a
                className={CONTACT_BUTTON_CLASS}
                href={contactUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon />
                Hubungi via WhatsApp
              </a>
            </div>
          </div>

          <div
            className="relative h-[400px] overflow-hidden rounded-[32px] border-8 border-white bg-site-placeholder shadow-[0_24px_60px_-38px_--alpha(var(--color-site-navy)/45%)] below-960:h-[340px] below-640:h-[260px] below-640:rounded-[26px] below-640:border-[6px]"
            data-reveal
            style={revealDelay(120)}
          >
            {umkm.image ? (
              <ResponsiveImage
                src={umkm.image}
                alt={`Foto ${umkm.name}`}
                widths={[480, 800, 1200]}
                sizes="(max-width: 960px) 92vw, 560px"
                loading="eager"
                fetchPriority="high"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 text-[13px] font-semibold text-site-muted [&_svg]:h-[34px] [&_svg]:w-[34px] [&_svg]:text-site-blue-400">
                <StoreIcon />
                <span>Belum ada foto</span>
              </div>
            )}
          </div>
        </div>
      </SiteContainer>
    </PageHero>
  );
}
