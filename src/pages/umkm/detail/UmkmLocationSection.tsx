import type { Umkm } from '@/types';
import { ArrowUpRightIcon, MapPinIcon } from '@/components/icons';
import SectionHeader from '@/components/site/SectionHeader';

interface UmkmLocationSectionProps {
  umkm: Umkm;
}

export default function UmkmLocationSection({ umkm }: UmkmLocationSectionProps) {
  const hasCoordinates = umkm.latitude !== null && umkm.longitude !== null;
  const mapQuery = hasCoordinates ? `${umkm.latitude},${umkm.longitude}` : umkm.address;
  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=20&output=embed`;
  const mapLinkUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;

  return (
    <section aria-labelledby="ukd-location-heading">
      <SectionHeader
        eyebrow="Lokasi UMKM"
        title="Temukan lokasinya"
        headingId="ukd-location-heading"
        description="Periksa titik lokasi UMKM di peta sebelum berkunjung."
        spacing="compact"
      />

      <div
        className="overflow-hidden rounded-[28px] border border-site-line bg-white below-640:rounded-3xl"
        data-reveal
      >
        <div className="h-[400px] bg-site-placeholder below-640:h-[280px]">
          <iframe
            title={`Lokasi ${umkm.name}`}
            src={mapEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="block h-full w-full border-0"
          />
        </div>
        <div className="flex items-center justify-between gap-[18px] px-[22px] py-[18px] below-640:flex-col below-640:items-start below-640:gap-3.5 below-640:px-[18px] below-640:py-4">
          <div className="flex min-w-0 items-start gap-2.5">
            <MapPinIcon className="mt-0.5 h-[18px] w-[18px] shrink-0 text-site-blue-500" />
            <div>
              <div className="text-[11px] leading-[1.4] font-extrabold tracking-[0.12em] text-site-muted uppercase">
                Alamat
              </div>
              <div className="mt-0.5 text-sm leading-[1.5] font-bold text-site-navy [overflow-wrap:anywhere]">
                {umkm.address}
              </div>
            </div>
          </div>
          <a
            className="inline-flex shrink-0 items-center gap-1.5 text-[13.5px] leading-[1.4] font-bold whitespace-nowrap text-site-blue-500 transition-colors hover:text-site-blue-600 [&_svg]:h-[15px] [&_svg]:w-[15px] [&_svg]:shrink-0"
            href={mapLinkUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Buka di Google Maps
            <ArrowUpRightIcon />
          </a>
        </div>
      </div>
    </section>
  );
}
