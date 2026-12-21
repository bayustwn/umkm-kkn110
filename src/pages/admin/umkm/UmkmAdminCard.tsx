import toast from 'react-hot-toast';
import { Copy, MapPin, Package } from 'lucide-react';
import {
  ADMIN_BADGE_ACTIVE_CLASS,
  ADMIN_BADGE_BLUE_CLASS,
  ADMIN_BADGE_PENDING_CLASS,
} from '@/components/admin/styles';
import { StoreIcon } from '@/components/icons';
import ResponsiveImage from '@/components/site/ResponsiveImage';
import { formatRupiah } from '@/utils/formatRupiah';
import type { AdminUmkmItem } from '@/types';

interface UmkmAdminCardProps {
  item: AdminUmkmItem;
  onDelete: (item: AdminUmkmItem) => void;
  onEdit: (id: string) => void;
  onApprove: (item: AdminUmkmItem) => void;
  onView: (item: AdminUmkmItem) => void;
}

const CARD_ACTION_CLASS =
  'cursor-pointer rounded-full px-2.5 py-1.5 text-xs font-semibold transition-colors';

export default function UmkmAdminCard({
  item,
  onDelete,
  onEdit,
  onApprove,
  onView,
}: UmkmAdminCardProps) {
  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(item.id);
      toast.success('ID berhasil disalin!');
    } catch {
      toast.error('Gagal menyalin ID');
    }
  };

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-site-line bg-white">
      <div className="relative h-56 w-full overflow-hidden bg-site-placeholder">
        {item.image ? (
          <ResponsiveImage
            src={item.image}
            alt={item.name}
            widths={[320, 480, 800]}
            sizes="(max-width: 768px) 92vw, (max-width: 1280px) 45vw, 320px"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-xs font-semibold text-site-muted [&_svg]:h-8 [&_svg]:w-8 [&_svg]:text-site-blue-400">
            <StoreIcon />
            <span>Belum ada foto</span>
          </div>
        )}
        <span className={`absolute top-3 left-3 ${ADMIN_BADGE_BLUE_CLASS}`}>
          {item.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <span
            className={
              item.status === 'active' ? ADMIN_BADGE_ACTIVE_CLASS : ADMIN_BADGE_PENDING_CLASS
            }
          >
            {item.status === 'active' ? 'Aktif' : 'Pending'}
          </span>
          <div className="flex min-w-0 items-center gap-1">
            <span className="truncate font-mono text-[11px] text-site-slate">ID: {item.id}</span>
            <button
              type="button"
              onClick={handleCopyId}
              className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-site-slate transition-colors hover:bg-site-blue-50 hover:text-site-blue-600"
              title="Salin ID"
              aria-label={`Salin ID ${item.name}`}
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <h3 className="line-clamp-1 text-lg leading-snug font-bold text-site-navy">{item.name}</h3>
        <p className="line-clamp-2 min-h-[2.6em] text-sm leading-relaxed text-site-slate">
          {item.description || 'Belum ada deskripsi.'}
        </p>

        <div className="my-2 space-y-2.5">
          <div className="flex items-center gap-2 text-sm text-site-slate">
            <MapPin className="h-4 w-4 shrink-0 text-site-blue-500" aria-hidden="true" />
            <span className="line-clamp-1">{item.address}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-site-slate">
            <Package className="h-4 w-4 shrink-0 text-site-blue-500" aria-hidden="true" />
            <span>{item.productCount} Produk</span>
          </div>
        </div>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-site-line pt-3">
          <div className="flex min-w-0 flex-col">
            <span className="text-xs text-site-slate">
              {item.lowestPrice !== null ? 'Mulai dari' : 'Harga'}
            </span>
            <span className="text-base leading-snug font-bold text-site-navy">
              {item.lowestPrice !== null ? formatRupiah(item.lowestPrice) : 'Belum ada produk'}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-0.5">
            <button
              type="button"
              onClick={() => onDelete(item)}
              className={`${CARD_ACTION_CLASS} text-site-red-strong hover:bg-site-red-soft`}
            >
              Hapus
            </button>
            <button
              type="button"
              onClick={() => onEdit(item.id)}
              className={`${CARD_ACTION_CLASS} text-site-blue-600 hover:bg-site-blue-50`}
            >
              Edit
            </button>
            {item.status === 'pending' && (
              <button
                type="button"
                onClick={() => onApprove(item)}
                className={`${CARD_ACTION_CLASS} text-site-green-ink hover:bg-site-green-soft`}
              >
                Setujui
              </button>
            )}
            <button
              type="button"
              onClick={() => onView(item)}
              className={`${CARD_ACTION_CLASS} text-site-blue-600 hover:bg-site-blue-50`}
            >
              Lihat →
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
