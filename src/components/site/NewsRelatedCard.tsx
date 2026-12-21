import { Link } from 'react-router-dom';
import type { News } from '@/types';
import { formatDate } from '@/utils/formatDate';
import { revealDelay } from '@/utils/reveal';
import ResponsiveImage from './ResponsiveImage';

interface NewsRelatedCardProps {
  news: News;
  delayMs?: number;
}

export default function NewsRelatedCard({ news, delayMs = 0 }: NewsRelatedCardProps) {
  return (
    <Link
      to={`/berita/${news.id}`}
      className="group flex min-w-0 items-center gap-3 border-t border-site-line-soft py-3.5 first:border-t-0 first:pt-0 last:pb-1"
      data-reveal
      style={revealDelay(delayMs)}
      aria-label={`Baca berita: ${news.title}`}
    >
      <span className="block h-[86px] w-[86px] shrink-0 overflow-hidden rounded-2xl bg-site-placeholder below-640:h-[76px] below-640:w-[76px] below-640:rounded-[14px] below-420:h-[68px] below-420:w-[68px] below-420:rounded-[13px]">
        {news.image ? (
          <ResponsiveImage
            src={news.image}
            alt={news.title}
            widths={[120, 180, 260]}
            sizes="86px"
            className="h-full w-full object-cover transition-transform duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-[1.06]"
          />
        ) : null}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-[5px]">
        <span className="text-[11.5px] leading-[1.35] font-semibold text-site-muted">
          {formatDate(news.created_at)}
        </span>
        <span className="line-clamp-2 text-sm leading-[1.4] font-bold tracking-[-0.005em] text-site-navy transition-colors group-hover:text-site-blue-600 below-640:text-[13.5px] below-420:text-[13px]">
          {news.title}
        </span>
      </span>
    </Link>
  );
}
