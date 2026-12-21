import { useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeftIcon, StoreIcon } from '@/components/icons';
import SiteContainer from '@/components/site/SiteContainer';
import SiteLayout from '@/components/site/SiteLayout';
import StateCard from '@/components/site/StateCard';
import { STATE_ACTION_CLASS } from '@/components/site/styles';
import { useUmkmById } from '@/hooks/useUmkm';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import UmkmDetailSkeleton from '../components/UmkmDetailSkeleton';
import UmkmDetailContent from './UmkmDetailContent';

export default function UmkmDetail() {
  const { id } = useParams();
  const { data: umkm, isLoading, isError } = useUmkmById(id);
  usePageMeta(umkm ? umkm.name : 'Detail UMKM');
  const pageRef = useRef<HTMLDivElement>(null);

  const revealKey = `${isLoading}|${isError}|${umkm?.id ?? ''}|${umkm?.product?.length ?? 0}`;
  useScrollReveal(pageRef, revealKey);

  return (
    <SiteLayout pageRef={pageRef}>
      {isLoading ? (
        <UmkmDetailSkeleton />
      ) : isError || !umkm ? (
        <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
          <SiteContainer className="pt-14 pb-6">
            <StateCard
              className="mx-auto max-w-[720px]"
              icon={<StoreIcon />}
              title="UMKM tidak ditemukan"
              description="UMKM yang kamu cari tidak tersedia, belum disetujui, atau sudah dihapus."
            >
              <Link to="/umkm" className={STATE_ACTION_CLASS}>
                <ArrowLeftIcon />
                Kembali ke UMKM
              </Link>
            </StateCard>
          </SiteContainer>
        </main>
      ) : (
        <UmkmDetailContent key={umkm.id} umkm={umkm} />
      )}
    </SiteLayout>
  );
}
