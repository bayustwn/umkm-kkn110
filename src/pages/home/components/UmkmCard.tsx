import { Link } from 'react-router-dom';
import type { UmkmDashboardItem } from '@/types';
import { formatRupiah } from '@/utils/formatRupiah';
import { revealDelay } from '../utils';
import { ArrowUpRightIcon, HeartIcon, MapPinIcon } from '@/components/icons';

interface UmkmCardProps {
  umkm: UmkmDashboardItem;
  delayMs: number;
}

export default function UmkmCard({ umkm, delayMs }: UmkmCardProps) {
  const description = umkm.description?.trim();
  const hasPrice = umkm.lowestPrice !== null && umkm.lowestPrice !== undefined;

  return (
    <Link
      to={`/umkm/${umkm.id}`}
      className="hp-umkm-card"
      data-hp-reveal
      style={revealDelay(delayMs)}
      aria-label={`Lihat detail UMKM ${umkm.name}`}
    >
      <div className="hp-thumb">
        {umkm.image ? (
          <img src={umkm.image} alt="" />
        ) : (
          <div className="hp-thumb-empty">Belum ada foto</div>
        )}
        {umkm.category?.name && <span className="hp-cat-chip">{umkm.category.name}</span>}
        <span className="hp-save" aria-hidden="true">
          <HeartIcon />
        </span>
      </div>
      <div className="hp-card-body">
        <h4>{umkm.name}</h4>
        <div className="hp-addr">
          <MapPinIcon />
          <span>{umkm.address}</span>
        </div>
        <div className="hp-tags">
          <span className="hp-mini-tag">{umkm._count.product} produk</span>
          {description && <span className="hp-mini-tag">{description}</span>}
        </div>
        <div className="hp-foot">
          <div>
            <div className="hp-price-lbl">{hasPrice ? 'Mulai dari' : 'Harga'}</div>
            <div className={`hp-price${hasPrice ? '' : ' hp-price-empty'}`}>
              {hasPrice ? formatRupiah(umkm.lowestPrice) : 'Belum ada produk'}
            </div>
          </div>
          <span className="hp-go" aria-hidden="true">
            <ArrowUpRightIcon />
          </span>
        </div>
      </div>
    </Link>
  );
}
