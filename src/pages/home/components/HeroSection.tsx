import { Link } from 'react-router-dom';
import type { UmkmDashboardItem } from '@/types';
import { formatRupiah } from '@/utils/formatRupiah';
import AnimatedNumber from './AnimatedNumber';
import HeroStats, { type HeroStat } from './HeroStats';
import { ArrowRightIcon, MapPinIcon, StoreIcon } from '@/components/icons';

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
    <section className="hp-hero">
      <div className="hp-hero-copy">
        <h1>
          Temukan UMKM <span className="hp-mark">terbaik</span> di Manukan Wetan.
        </h1>
        <p className="hp-lead">
          Dukung ekonomi lokal dengan mengenal dan menggunakan produk serta layanan dari para
          pelaku usaha kecil menengah di sekitar Anda.
        </p>
        <div className="hp-hero-cta">
          <button type="button" onClick={onExplore} className="hp-btn hp-btn-primary">
            Jelajahi UMKM
            <ArrowRightIcon />
          </button>
          <Link to="/register" className="hp-btn hp-btn-outline">
            <StoreIcon />
            Daftarkan Usaha
          </Link>
        </div>

        <HeroStats stats={stats} loading={statsLoading} />
      </div>

      <div className="hp-hero-visual">
        <div className="hp-blob-dot" aria-hidden="true" />
        <div className="hp-ring" aria-hidden="true" />
        <div className="hp-hero-photo">
          <img src="/images/manukan.jpg" alt="Kelurahan Manukan Wetan" />
          <div className="hp-loc-pill">
            <MapPinIcon />
            Manukan Wetan, Surabaya
          </div>
        </div>

        <div className="hp-float-card hp-float-stat">
          <div className="hp-ic">
            <StoreIcon />
          </div>
          <div>
            <div className="hp-num">
              <AnimatedNumber value={umkmTotal} loading={statsLoading} />
            </div>
            <div className="hp-sub">UMKM Terdaftar</div>
          </div>
        </div>

        <div className="hp-float-card hp-float-prod">
          <img src={floatImage} alt="" />
          <div className="hp-float-prod-info">
            <div className="hp-name">{floatName}</div>
            <div className="hp-price">{floatPrice}</div>
            <div className="hp-cat">{floatLabel}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
