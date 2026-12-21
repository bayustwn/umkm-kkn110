import { useRef } from 'react';
import CtaSection from './components/CtaSection';
import HeroSection from './components/HeroSection';
import NewsSection from './components/NewsSection';
import UmkmSection from './components/UmkmSection';
import PageHero from '@/components/site/PageHero';
import SiteContainer from '@/components/site/SiteContainer';
import SiteLayout from '@/components/site/SiteLayout';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { useDashboard } from '@/hooks/useDashboard';
import { useCategories, useUmkm } from '@/hooks/useUmkm';
import { usePageMeta } from '@/hooks/usePageMeta';
import { prefersReducedMotion } from '@/utils/motion';

const REVEAL_OPTIONS = { selector: '[data-reveal]' } as const;

export default function Home() {
  usePageMeta();
  const { data, isLoading, isError } = useDashboard();
  const { data: allUmkm, isLoading: isUmkmLoading } = useUmkm();
  const { data: categories, isLoading: isCategoriesLoading } = useCategories();
  const umkmSectionRef = useRef<HTMLElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);

  const umkmPreview = data?.umkm?.items ?? [];
  const newsItems = data?.news?.items ?? [];

  const umkmTotal = data?.umkm?.total ?? allUmkm?.length ?? 0;
  const categoryTotal =
    categories?.length ??
    new Set(umkmPreview.map((umkm) => umkm.category?.name).filter(Boolean)).size;
  const productTotal = allUmkm
    ? allUmkm.reduce((total, umkm) => total + umkm.productCount, 0)
    : umkmPreview.reduce((total, umkm) => total + umkm._count.product, 0);
  const statsLoading = isLoading || isUmkmLoading || isCategoriesLoading;

  const stats = [
    { label: 'UMKM Terdaftar', value: umkmTotal },
    { label: 'Kategori Usaha', value: categoryTotal },
    { label: 'Produk Lokal', value: productTotal },
  ];

  const revealKey = `${isLoading}|${isError}|${newsItems.length}|${umkmPreview.length}`;
  useScrollReveal(pageRef, revealKey, REVEAL_OPTIONS);

  const scrollToUmkm = () => {
    umkmSectionRef.current?.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <SiteLayout pageRef={pageRef} footerReveal navbarAnimated>
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <PageHero mask={52} dotOpacityClassName="before:opacity-50">
          <SiteContainer>
            <HeroSection
              stats={stats}
              statsLoading={statsLoading}
              featuredUmkm={umkmPreview[0]}
              onExplore={scrollToUmkm}
            />
          </SiteContainer>
        </PageHero>

        {isError && (
          <SiteContainer>
            <p
              className="mt-0 mb-2 rounded-2xl border border-site-red-border bg-site-red-soft px-[18px] py-3.5 text-sm font-semibold text-site-red-ink"
              role="alert"
            >
              Gagal memuat data terbaru. Silakan muat ulang halaman.
            </p>
          </SiteContainer>
        )}

        <NewsSection newsItems={newsItems} isLoading={isLoading} />
        <UmkmSection umkmItems={umkmPreview} isLoading={isLoading} sectionRef={umkmSectionRef} />
        <CtaSection />
      </main>
    </SiteLayout>
  );
}
