import { useRef } from 'react';
import CtaSection from './components/CtaSection';
import HeroSection from './components/HeroSection';
import Footer from '@/components/layout/Footer';
import Navbar from '@/components/layout/Navbar';
import NewsSection from './components/NewsSection';
import UmkmSection from './components/UmkmSection';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { useDashboard } from '@/hooks/useDashboard';
import { useCategories, useUmkm } from '@/hooks/useUmkm';
import { prefersReducedMotion } from '@/utils/motion';
import './home.css';

const REVEAL_OPTIONS = { selector: '[data-hp-reveal]' } as const;

export default function Home() {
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
    <div className="home-page hp-anim-ready" ref={pageRef}>
      <div className="hp-hero-wrap">
        <Navbar transparent />
        <div className="hp-container">
          <HeroSection
            stats={stats}
            statsLoading={statsLoading}
            featuredUmkm={umkmPreview[0]}
            onExplore={scrollToUmkm}
          />
        </div>
      </div>

      {isError && (
        <div className="hp-container">
          <p className="hp-alert" role="alert">
            Gagal memuat data terbaru. Silakan muat ulang halaman.
          </p>
        </div>
      )}

      <NewsSection newsItems={newsItems} isLoading={isLoading} />
      <UmkmSection umkmItems={umkmPreview} isLoading={isLoading} sectionRef={umkmSectionRef} />
      <CtaSection />
      <Footer reveal />
    </div>
  );
}
