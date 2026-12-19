import type { RefObject } from 'react';
import type { UmkmDashboardItem } from '@/types';
import SectionHeader from './SectionHeader';
import UmkmCard from './UmkmCard';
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
      className="hp-umkm"
      id="daftar-umkm"
      ref={sectionRef}
      aria-labelledby="hp-umkm-heading"
    >
      <div className="hp-container">
        <SectionHeader
          eyebrow="Daftar UMKM Manukan Wetan"
          title="UMKM pilihan di sekitar Anda"
          headingId="hp-umkm-heading"
          linkTo="/umkm"
          linkLabel="Lihat semua UMKM"
        />

        {isLoading ? (
          <div className="hp-umkm-grid" aria-busy="true">
            <UmkmSkeleton />
          </div>
        ) : umkmItems.length > 0 ? (
          <div className="hp-umkm-grid">
            {umkmItems.map((umkm, index) => (
              <UmkmCard key={umkm.id} umkm={umkm} delayMs={index * 80} />
            ))}
          </div>
        ) : (
          <div className="hp-empty">Belum ada UMKM yang terdaftar.</div>
        )}
      </div>
    </section>
  );
}
