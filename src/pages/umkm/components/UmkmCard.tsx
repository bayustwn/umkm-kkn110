import { Link } from 'react-router-dom';
import type { UmkmListItem } from '@/types';
import { formatRupiah } from '@/utils/formatRupiah';
import { ArrowUpRightIcon, MapPinIcon, StoreIcon } from '@/components/icons';
import { umkmRevealDelay } from '../utils';

interface UmkmCardProps {
  umkm: UmkmListItem;
  delayMs?: number;
}

export default function UmkmCard({ umkm, delayMs = 0 }: UmkmCardProps) {
  const description = umkm.description?.trim();
  const hasPrice = umkm.lowestPrice !== null && umkm.lowestPrice !== undefined;

  return (
    <Link
      to={`/umkm/${umkm.id}`}
      className="uk-card"
      data-uk-reveal
      style={umkmRevealDelay(delayMs)}
      aria-label={`Lihat detail UMKM ${umkm.name}`}
    >
      <div className="uk-card-media">
        {umkm.image ? (
          <img src={umkm.image} alt="" loading="lazy" />
        ) : (
          <span className="uk-card-empty">Belum ada foto</span>
        )}
        {umkm.category && <span className="uk-card-cat">{umkm.category}</span>}
      </div>

      <div className="uk-card-body">
        <h3>{umkm.name}</h3>
        <div className="uk-card-addr">
          <MapPinIcon />
          <span>{umkm.address}</span>
        </div>
        {description && <p className="uk-card-desc">{description}</p>}

        <div className="uk-card-tags">
          <span className="uk-mini-tag">
            <StoreIcon />
            {umkm.productCount} produk
          </span>
        </div>

        <div className="uk-card-foot">
          <div>
            <div className="uk-price-lbl">{hasPrice ? 'Mulai dari' : 'Harga'}</div>
            <div className={`uk-price${hasPrice ? '' : ' is-empty'}`}>
              {hasPrice ? formatRupiah(umkm.lowestPrice) : 'Belum ada produk'}
            </div>
          </div>
          <span className="uk-go" aria-hidden="true">
            <ArrowUpRightIcon />
          </span>
        </div>
      </div>
    </Link>
  );
}
