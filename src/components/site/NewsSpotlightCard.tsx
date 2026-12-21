import { Link } from 'react-router-dom';
import type { News } from '@/types';
import { formatDate } from '@/utils/formatDate';
import { getNewsText } from '@/utils/newsContent';
import { getReadingTime } from '@/utils/readingTime';
import { revealDelay } from '@/utils/reveal';
import { ArrowUpRightIcon, CalendarIcon } from '@/components/icons';
import ResponsiveImage from './ResponsiveImage';
import { SITE_CHIP_WHITE_CLASS } from './styles';

interface NewsSpotlightCardProps {
  news: News;
  badge: string;
  variant?: 'home' | 'news';
  delayMs?: number;
}

export default function NewsSpotlightCard({
  news,
  badge,
  variant = 'news',
  delayMs = 0,
}: NewsSpotlightCardProps) {
  const isHome = variant === 'home';

  return (
    <Link
      to={`/berita/${news.id}`}
      className={`group relative block cursor-pointer overflow-hidden rounded-[28px] text-white after:pointer-events-none after:absolute after:inset-0 after:bg-[linear-gradient(180deg,--alpha(var(--color-site-navy-deepest)/5%)_28%,--alpha(var(--color-site-navy-deepest)/87%)_100%)] after:content-[''] below-640:rounded-3xl ${
        isHome
          ? 'h-[452px] bg-site-blue-950 below-640:h-[420px]'
          : 'h-[430px] bg-site-blue-900 below-960:h-[400px] below-640:h-[380px] below-420:h-[360px]'
      }`}
      data-reveal
      style={revealDelay(delayMs)}
      aria-label={`Baca berita: ${news.title}`}
    >
      {news.image ? (
        <ResponsiveImage
          src={news.image}
          alt={news.title}
          widths={[480, 800, 1200]}
          sizes="(max-width: 1100px) 92vw, 680px"
          loading="eager"
          fetchPriority="high"
          className="block h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-[1.045]"
        />
      ) : (
        <span className="block h-full w-full bg-site-blue-900" aria-hidden="true" />
      )}

      <div
        className={`absolute z-[2] text-white ${
          isHome
            ? 'right-8 bottom-[30px] left-8 below-640:right-5 below-640:bottom-[22px] below-640:left-5'
            : 'right-[26px] bottom-6 left-7 below-640:right-5 below-640:bottom-5 below-640:left-5 below-420:right-4 below-420:bottom-4 below-420:left-4'
        }`}
      >
        <span className={SITE_CHIP_WHITE_CLASS}>{badge}</span>
        <h3
          className={`mt-3.5 max-w-[88%] font-extrabold tracking-[-0.02em] text-white ${
            isHome
              ? 'line-clamp-3 text-[28px] leading-[1.24] below-640:mt-3 below-640:max-w-full below-640:text-[22px]'
              : 'line-clamp-2 text-[25px] leading-[1.26] below-960:text-[23px] below-640:mt-3 below-640:text-[21px] below-420:text-[19px]'
          }`}
        >
          {news.title}
        </h3>
        <p
          className={`line-clamp-2 mt-2.5 text-white/80 ${
            isHome
              ? 'max-w-[86%] text-[14.5px] leading-[1.65] below-640:max-w-full below-640:text-[13.5px]'
              : 'max-w-[88%] text-sm leading-[1.65] below-640:mt-2 below-640:text-[13px] below-420:text-[12.5px]'
          }`}
        >
          {getNewsText(news.content)}
        </p>
        <div className="mt-4 flex items-center gap-2 pr-[58px] text-[12.5px] leading-[1.4] font-semibold text-white/82 below-640:mt-3 below-640:pr-12 below-640:text-[11.5px] below-420:text-[11px] [&_svg]:h-3.5 [&_svg]:w-3.5 [&_svg]:shrink-0">
          <CalendarIcon />
          <span>{formatDate(news.created_at)}</span>
          <span className={isHome ? 'below-380:hidden' : undefined}>
            · {getReadingTime(news.content)} menit baca
          </span>
        </div>
      </div>

      <span
        className={`absolute z-[3] flex items-center justify-center rounded-full border border-white/42 bg-white/18 text-white transition-[background-color,transform] duration-200 group-hover:bg-white/28 motion-safe:group-hover:scale-[1.06] [&_svg]:h-[19px] [&_svg]:w-[19px] below-640:[&_svg]:h-4 below-640:[&_svg]:w-4 ${
          isHome
            ? 'right-7 bottom-7 h-12 w-12 below-640:right-[18px] below-640:bottom-[18px] below-640:h-10 below-640:w-10'
            : 'right-6 bottom-6 h-[46px] w-[46px] below-640:right-4 below-640:bottom-4 below-640:h-10 below-640:w-10'
        }`}
        aria-hidden="true"
      >
        <ArrowUpRightIcon />
      </span>
    </Link>
  );
}
