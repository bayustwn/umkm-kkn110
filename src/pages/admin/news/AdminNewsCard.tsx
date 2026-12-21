import { NewsIcon } from '@/components/icons';
import ResponsiveImage from '@/components/site/ResponsiveImage';
import { formatDate } from '@/utils/formatDate';
import { getNewsText } from '@/utils/newsContent';
import type { News } from '@/types';

interface AdminNewsCardProps {
  item: News;
  onDelete: (item: News) => void;
  onEdit: (id: string) => void;
  onView: (id: string) => void;
}

const CARD_ACTION_CLASS =
  'cursor-pointer rounded-full px-2.5 py-1.5 text-sm font-semibold transition-colors';

export default function AdminNewsCard({ item, onDelete, onEdit, onView }: AdminNewsCardProps) {
  return (
    <article className="flex w-full min-w-0 flex-row items-center gap-4 rounded-2xl border border-site-line bg-white p-4 md:gap-5">
      <div className="h-36 w-28 shrink-0 overflow-hidden rounded-xl bg-site-placeholder md:h-40 md:w-56">
        {item.image ? (
          <ResponsiveImage
            src={item.image}
            alt={item.title}
            widths={[240, 400, 640]}
            sizes="(max-width: 768px) 112px, 224px"
            className="h-full w-full object-cover"
          />
        ) : (
          <span
            className="flex h-full w-full items-center justify-center text-site-blue-400 [&_svg]:h-8 [&_svg]:w-8"
            aria-hidden="true"
          >
            <NewsIcon />
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="text-xs leading-none font-medium text-site-slate">
          {formatDate(item.created_at)}
        </p>
        <h2 className="line-clamp-1 text-base leading-snug font-bold text-site-navy md:text-lg">
          {item.title}
        </h2>
        <p className="line-clamp-2 text-sm leading-relaxed text-site-slate">
          {getNewsText(item.content)}
        </p>
        <div className="mt-1.5 flex flex-wrap gap-1">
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
          <button
            type="button"
            onClick={() => onView(item.id)}
            className={`${CARD_ACTION_CLASS} text-site-blue-600 hover:bg-site-blue-50`}
          >
            Lihat →
          </button>
        </div>
      </div>
    </article>
  );
}
