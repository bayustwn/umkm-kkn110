import type { RefObject } from 'react';
import type { UmkmDashboardItem } from '@/types';
import SectionHeader from '@/components/site/SectionHeader';
import { SITE_CONTAINER_CLASS } from '@/components/site/styles';
import UmkmCard from '@/components/site/UmkmCard';
import UmkmSkeleton from './UmkmSkeleton';

interface UmkmSectionProps {
  umkmItems: UmkmDashboardItem[];
  isLoading: boolean;
  sectionRef: RefObject<HTMLElement | null>;
}

export default function UmkmSection({
  umkmItems,
  isLoading,
  sectionRef,
}: UmkmSectionProps) {
  return (
    <section
      className="pt-[76px] pb-5 below-640:pt-14 below-640:pb-3"
      id="daftar-umkm"
      ref={sectionRef}
      aria-labelledby="hp-umkm-heading"
    >
      <div className={SITE_CONTAINER_CLASS}>
        <SectionHeader
          eyebrow="Daftar UMKM Manukan Wetan"
          title="UMKM pilihan di sekitar Anda"
          headingId="hp-umkm-heading"
          linkTo="/umkm"
          linkLabel="Lihat semua UMKM"
          size="lg"
        />

        {isLoading ? (
          <div
            className="grid grid-cols-4 gap-[22px] below-1100:grid-cols-2 below-640:gap-4 below-520:grid-cols-1"
            aria-busy="true"
          >
            <UmkmSkeleton />
          </div>
        ) : umkmItems.length > 0 ? (
          <div className="grid grid-cols-4 gap-[22px] below-1100:grid-cols-2 below-640:gap-4 below-520:grid-cols-1">
            {umkmItems.map((umkm, index) => (
              <UmkmCard
                key={umkm.id}
                variant="home"
                delayMs={index * 80}
                umkm={{
                  id: umkm.id,
                  name: umkm.name,
                  image: umkm.image,
                  address: umkm.address,
                  description: umkm.description,
                  category: umkm.category?.name,
                  productCount: umkm._count.product,
                  lowestPrice: umkm.lowestPrice,
                }}
              />
            ))}
          </div>
        ) : (
          <div className="col-span-full rounded-3xl border border-site-line bg-white px-6 py-11 text-center text-[14.5px] font-medium text-site-slate">
            Belum ada UMKM yang terdaftar.
          </div>
        )}
      </div>
    </section>
  );
}
