import { useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import Footer from '@/components/layout/Footer';
import Navbar from '@/components/layout/Navbar';
import { useUmkmById } from '@/hooks/useUmkm';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { WA_ADMIN_NUMBER } from '@/constants';
import { formatRupiah } from '@/utils/formatRupiah';
import { normalizePhoneNumber } from '@/utils/phone';
import {
  ArrowLeftIcon,
  ArrowUpRightIcon,
  MapPinIcon,
  PhoneIcon,
  StoreIcon,
  WhatsAppIcon,
} from '@/components/icons';
import UmkmDetailSkeleton from '../components/UmkmDetailSkeleton';
import UmkmSectionHeader from '../components/UmkmSectionHeader';
import UmkmState from '../components/UmkmState';
import { umkmRevealDelay } from '../utils';
import type { Umkm, UmkmProduct } from '@/types';
import '../umkm.css';

function buildWhatsAppUrl(number: string, message: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

interface ProductCardProps {
  product: UmkmProduct;
  umkmName: string;
  waNumber: string;
  delayMs: number;
}

function ProductCard({ product, umkmName, waNumber, delayMs }: ProductCardProps) {
  const description = product.description?.trim();
  const buyUrl = buildWhatsAppUrl(
    waNumber,
    `Permisi dengan umkm ${umkmName}, saya ingin membeli ${product.name}. Mohon bantuannya terima kasih`,
  );

  return (
    <article className="ukd-product" data-uk-reveal style={umkmRevealDelay(delayMs)}>
      <div className="ukd-product-media">
        {product.image ? (
          <img src={product.image} alt={product.name} loading="lazy" />
        ) : (
          <span className="ukd-product-empty" aria-hidden="true">
            <StoreIcon />
          </span>
        )}
      </div>

      <div className="ukd-product-body">
        <h3>{product.name}</h3>
        {description && <p>{description}</p>}

        <div className="ukd-product-foot">
          <div>
            <div className="ukd-price-lbl">Harga</div>
            <div className="ukd-price">{formatRupiah(product.price)}</div>
          </div>
          <a
            className="ukd-buy"
            href={buyUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Beli ${product.name} via WhatsApp`}
          >
            Beli
          </a>
        </div>
      </div>
    </article>
  );
}

function UmkmDetailContent({ umkm }: { umkm: Umkm }) {
  const waNumber = normalizePhoneNumber(umkm.phone, WA_ADMIN_NUMBER);
  const contactUrl = buildWhatsAppUrl(waNumber, `Permisi saya apa benar ini dengan umkm ${umkm.name}?`);
  const products = umkm.product ?? [];

  const hasCoordinates = umkm.latitude !== null && umkm.longitude !== null;
  const mapQuery = hasCoordinates ? `${umkm.latitude},${umkm.longitude}` : umkm.address;
  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=20&output=embed`;
  const mapLinkUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;

  return (
    <main className="ukd-main">
      <section className="ukd-hero">
        <div className="site-container ukd-hero-inner">
          <Link to="/umkm" className="ukd-back" data-uk-reveal>
            <ArrowLeftIcon />
            Kembali ke UMKM
          </Link>

          <div className="ukd-hero-grid">
            <div className="ukd-hero-copy" data-uk-reveal>
              {umkm.category?.name && <span className="uk-chip">{umkm.category.name}</span>}
              <h1>{umkm.name}</h1>
              {umkm.description && <p className="ukd-lead">{umkm.description}</p>}

              <div className="ukd-meta">
                <div className="ukd-meta-item">
                  <MapPinIcon />
                  <span>{umkm.address}</span>
                </div>
                <div className="ukd-meta-item">
                  <StoreIcon />
                  <span>{products.length} produk</span>
                </div>
                {umkm.phone && (
                  <div className="ukd-meta-item">
                    <PhoneIcon />
                    <span>{umkm.phone}</span>
                  </div>
                )}
              </div>

              <div className="ukd-actions">
                <a
                  className="ukd-btn ukd-btn-wa"
                  href={contactUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <WhatsAppIcon />
                  Hubungi via WhatsApp
                </a>
              </div>
            </div>

            <div className="ukd-hero-media" data-uk-reveal style={umkmRevealDelay(120)}>
              {umkm.image ? (
                <img src={umkm.image} alt={`Foto ${umkm.name}`} />
              ) : (
                <div className="ukd-hero-empty">
                  <StoreIcon />
                  <span>Belum ada foto</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="site-container ukd-content">
        <section className="ukd-section" aria-labelledby="ukd-location-heading">
          <UmkmSectionHeader
            eyebrow="Lokasi UMKM"
            title="Temukan lokasinya"
            headingId="ukd-location-heading"
            description="Periksa titik lokasi UMKM di peta sebelum berkunjung."
          />

          <div className="ukd-map-card" data-uk-reveal>
            <div className="ukd-map-frame">
              <iframe
                title={`Lokasi ${umkm.name}`}
                src={mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <div className="ukd-map-info">
              <div className="ukd-map-address">
                <MapPinIcon />
                <div>
                  <div className="ukd-map-label">Alamat</div>
                  <div className="ukd-map-value">{umkm.address}</div>
                </div>
              </div>
              <a
                className="ukd-map-link"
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

        <section className="ukd-section" aria-labelledby="ukd-products-heading">
          <UmkmSectionHeader
            eyebrow="Katalog Produk"
            title="Produk yang tersedia"
            headingId="ukd-products-heading"
            description={
              products.length > 0
                ? `${products.length} produk dari ${umkm.name} bisa dibeli langsung lewat WhatsApp.`
                : `Belum ada produk yang ditambahkan oleh ${umkm.name}.`
            }
          />

          {products.length > 0 ? (
            <div className="ukd-product-grid">
              {products.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  umkmName={umkm.name}
                  waNumber={waNumber}
                  delayMs={(index % 4) * 70}
                />
              ))}
            </div>
          ) : (
            <UmkmState
              icon={<StoreIcon />}
              title="Belum ada produk"
              description="Hubungi UMKM ini langsung via WhatsApp untuk menanyakan produk yang tersedia."
            >
              <a
                className="uk-state-btn uk-state-btn-wa"
                href={contactUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon />
                Hubungi via WhatsApp
              </a>
            </UmkmState>
          )}
        </section>
      </div>
    </main>
  );
}

export default function UmkmDetail() {
  const { id } = useParams();
  const { data: umkm, isLoading, isError } = useUmkmById(id);
  const pageRef = useRef<HTMLDivElement>(null);

  const revealKey = `${isLoading}|${isError}|${umkm?.id ?? ''}|${umkm?.product?.length ?? 0}`;
  useScrollReveal(pageRef, revealKey, { selector: '[data-uk-reveal]' });

  return (
    <div className="site-page umkm-page ukd-page uk-anim-ready" ref={pageRef}>
      <Navbar />
      {isLoading ? (
        <UmkmDetailSkeleton />
      ) : isError || !umkm ? (
        <main className="ukd-main">
          <div className="site-container ukd-state-wrap">
            <UmkmState
              icon={<StoreIcon />}
              title="UMKM tidak ditemukan"
              description="UMKM yang kamu cari tidak tersedia, belum disetujui, atau sudah dihapus."
            >
              <Link to="/umkm" className="uk-state-btn">
                <ArrowLeftIcon />
                Kembali ke UMKM
              </Link>
            </UmkmState>
          </div>
        </main>
      ) : (
        <UmkmDetailContent umkm={umkm} />
      )}
      <Footer />
    </div>
  );
}
