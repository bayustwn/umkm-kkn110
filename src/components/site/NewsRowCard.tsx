import { Link } from 'react-router-dom';
import type { News } from '@/types';
import { formatDate } from '@/utils/formatDate';
import { getNewsText } from '@/utils/newsContent';
import { getReadingTime } from '@/utils/readingTime';
import { revealDelay } from '@/utils/reveal';
import { ArrowRightIcon, CalendarIcon } from '@/components/icons';
import ResponsiveImage from './ResponsiveImage';
import { SITE_CHIP_SOFT_CLASS } from './styles';

interface NewsRowCardProps {
  news: News;
  variant?: 'side' | 'list';
  delayMs?: number;
}

export default function NewsRowCard({ news, variant = 'list', delayMs = 0 }: NewsRowCardProps) {
  const isSide = variant === 'side';

  if (isSide) {
    return (
      <Link
        to={`/berita/${news.id}`}
        className="group flex min-w-0 flex-1 cursor-pointer items-center gap-[18px] rounded-3xl border border-site-line bg-white p-3.5 transition-[border-color,transform] duration-[250ms] hover:border-site-line-hover motion-safe:hover:-translate-y-[3px] below-1100:flex-none below-640:gap-3 below-640:rounded-[20px] below-640:p-3 below-380:gap-2.5 below-380:p-2.5"
        data-reveal
        style={revealDelay(delayMs)}
        aria-label={`Baca berita: ${news.title}`}
      >
        <span className="block w-[198px] min-h-[160px] shrink-0 self-stretch overflow-hidden rounded-2xl bg-site-placeholder below-1100:min-h-[170px] below-640:min-h-[140px] below-640:w-[112px] below-640:rounded-[14px] below-380:min-h-[132px] below-380:w-[92px]">
          {news.image ? (
            <ResponsiveImage
              src={news.image}
              alt={news.title}
              widths={[240, 400, 640]}
              sizes="(max-width: 380px) 92px, (max-width: 640px) 112px, (max-width: 1100px) 240px, 198px"
              className="h-full w-full object-cover transition-transform duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-[1.06]"
            />
          ) : null}
        </span>

        <span className="flex min-w-0 flex-1 flex-col pr-2 below-640:pr-1">
          <span className={SITE_CHIP_SOFT_CLASS}>Berita</span>
          <span className="mt-2.5 line-clamp-2 text-[18px] leading-[1.35] font-extrabold tracking-[-0.015em] text-site-navy below-640:mt-2 below-640:text-[15.5px] below-380:text-[14.5px]">
            {news.title}
          </span>
          <span className="mt-2.5 flex items-center gap-[7px] text-xs leading-[1.4] font-semibold text-site-muted below-640:mt-2 below-640:text-[11px] [&_svg]:h-[13px] [&_svg]:w-[13px] [&_svg]:shrink-0">
            <CalendarIcon />
            {formatDate(news.created_at)}
          </span>
          <span className="mt-3.5 flex items-center justify-between gap-3 below-640:mt-2.5 below-380:gap-2">
            <span className="text-[13px] font-bold text-site-blue-500 below-640:text-xs below-380:text-[11.5px] below-380:whitespace-nowrap">
              Baca selengkapnya
            </span>
            <span
              className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-site-blue-50 text-site-blue-500 transition-[background-color,color,transform] duration-[250ms] group-hover:bg-site-blue-500 group-hover:text-white motion-safe:group-hover:scale-[1.06] below-640:h-[30px] below-640:w-[30px] below-380:h-7 below-380:w-7 [&_svg]:h-[15px] [&_svg]:w-[15px]"
              aria-hidden="true"
            >
              <ArrowRightIcon />
            </span>
          </span>
        </span>
      </Link>
    );
  }

  return (
    <Link
      to={`/berita/${news.id}`}
      className="group flex min-w-0 cursor-pointer items-stretch overflow-hidden rounded-3xl border border-site-line bg-white transition-[border-color,transform] duration-[250ms] hover:border-site-line-hover motion-safe:hover:-translate-y-1 below-560:flex-col below-560:rounded-[22px]"
      data-reveal
      style={revealDelay(delayMs)}
      aria-label={`Baca berita: ${news.title}`}
    >
      <span className="relative block min-h-[240px] min-w-[190px] shrink-0 basis-[42%] overflow-hidden bg-site-placeholder below-560:h-[200px] below-560:min-h-0 below-560:w-full below-560:min-w-0 below-560:basis-auto">
        {news.image ? (
          <ResponsiveImage
            src={news.image}
            alt={news.title}
            widths={[480, 800, 1200]}
            sizes="(max-width: 560px) 92vw, (max-width: 900px) 42vw, 500px"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-[1.06]"
          />
        ) : null}
      </span>

      <div className="flex min-w-0 flex-1 flex-col items-start p-[22px] pb-5 below-1180:p-5 below-1180:pb-[18px] below-560:w-full below-560:p-[18px] below-560:pb-4">
        <span className={SITE_CHIP_SOFT_CLASS}>Berita</span>
        <h3 className="mt-2.5 line-clamp-2 text-[18.5px] leading-[1.38] font-extrabold tracking-[-0.015em] text-site-navy below-1180:text-[17.5px] below-560:text-[17px]">
          {news.title}
        </h3>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-[7px] gap-y-1 text-xs leading-[1.4] font-semibold text-site-muted [&_svg]:h-[13px] [&_svg]:w-[13px] [&_svg]:shrink-0 [&_svg]:text-site-blue-400">
          <CalendarIcon />
          <span>{formatDate(news.created_at)}</span>
          <span>· {getReadingTime(news.content)} menit baca</span>
        </div>
        <p className="mt-2.5 line-clamp-2 text-[13.5px] leading-[1.65] text-site-slate">
          {getNewsText(news.content)}
        </p>
        <div className="mt-auto flex w-full items-center justify-between gap-3 pt-4">
          <span className="text-[13px] font-bold text-site-blue-500">Baca selengkapnya</span>
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-site-blue-50 text-site-blue-500 transition-[background-color,color,transform] duration-[250ms] group-hover:bg-site-blue-500 group-hover:text-white motion-safe:group-hover:scale-[1.06] [&_svg]:h-[15px] [&_svg]:w-[15px]"
            aria-hidden="true"
          >
            <ArrowRightIcon />
          </span>
        </div>
      </div>
    </Link>
  );
}
