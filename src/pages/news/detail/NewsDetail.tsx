import { useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useNewsById, useOtherNews } from '@/hooks/useNews';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { formatDate } from '@/utils/formatDate';
import { getReadingTime } from '@/utils/readingTime';
import { newsContentToHtml, sanitizeNewsHtml } from '@/utils/newsContent';
import { revealDelay } from '@/utils/reveal';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarIcon,
  NewsIcon,
} from '@/components/icons';
import BackLink from '@/components/site/BackLink';
import Eyebrow from '@/components/site/Eyebrow';
import NewsRelatedCard from '@/components/site/NewsRelatedCard';
import PageHero from '@/components/site/PageHero';
import ResponsiveImage from '@/components/site/ResponsiveImage';
import SiteContainer from '@/components/site/SiteContainer';
import SiteLayout from '@/components/site/SiteLayout';
import Skeleton from '@/components/site/Skeleton';
import StateCard from '@/components/site/StateCard';
import { SITE_CHIP_SOFT_CLASS, STATE_ACTION_CLASS } from '@/components/site/styles';
import type { News } from '@/types';
import NewsDetailSkeleton from './NewsDetailSkeleton';

const ALL_NEWS_LINK_CLASS =
  'mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-site-line-strong bg-site-blue-50 px-4 text-[13px] leading-none font-bold text-site-blue-600 transition-[border-color,background-color,color] duration-200 hover:border-site-blue-500 hover:bg-site-blue-500 hover:text-white [&_svg]:h-[15px] [&_svg]:w-[15px] [&_svg]:shrink-0 motion-safe:hover:[&_svg]:translate-x-[3px]';

const REVEAL_OPTIONS = { selector: '[data-reveal]' } as const;

function NewsDetailContent({
  news,
  otherNews,
  otherLoading,
}: {
  news: News;
  otherNews: News[];
  otherLoading: boolean;
}) {
  const readingTime = getReadingTime(news.content);
  const contentHtml = sanitizeNewsHtml(newsContentToHtml(news.content));

  return (
    <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
      <PageHero mask={42}>
        <SiteContainer className="relative z-[2] pt-[30px] pb-10 below-960:pt-7 below-960:pb-9 below-640:pt-5 below-640:pb-7">
          <BackLink to="/berita">Kembali ke Berita</BackLink>

          <header className="mt-6 max-w-[980px] below-640:mt-[18px]" data-reveal>
            <span className={SITE_CHIP_SOFT_CLASS}>Berita</span>
            <h1 className="mt-4 text-[52px] leading-[1.08] font-extrabold tracking-[-0.03em] text-site-navy [overflow-wrap:anywhere] [text-wrap:balance] below-1180:text-[46px] below-960:text-[40px] below-640:mt-3.5 below-640:text-[32px] below-640:leading-[1.12] below-420:text-[29px]">
              {news.title}
            </h1>
            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-[13.5px] leading-[1.4] font-semibold text-site-slate below-640:mt-4 below-640:text-[12.5px] [&>span]:inline-flex [&>span]:items-center [&>span]:gap-[7px] [&_svg]:h-4 [&_svg]:w-4 [&_svg]:shrink-0 [&_svg]:text-site-blue-500">
              <span>
                <CalendarIcon />
                {formatDate(news.created_at)}
              </span>
              <span className="h-1 w-1 rounded-full bg-site-line-strong" aria-hidden="true" />
              <span>{readingTime} menit baca</span>
            </div>
          </header>

          <div
            className="group relative mt-8 h-[480px] overflow-hidden rounded-[32px] border-[8px] border-white bg-site-placeholder shadow-[0_24px_60px_-38px_--alpha(var(--color-site-navy)/45%)] below-1180:h-[440px] below-960:h-[380px] below-640:mt-6 below-640:h-[240px] below-640:rounded-[26px] below-640:border-[6px]"
            data-reveal
            style={revealDelay(120)}
          >
            {news.image ? (
              <ResponsiveImage
                src={news.image}
                alt={news.title}
                widths={[640, 960, 1280]}
                sizes="(max-width: 640px) 92vw, (max-width: 1180px) 88vw, 1120px"
                loading="eager"
                fetchPriority="high"
                className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-[1.035]"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 text-[13px] font-semibold text-site-muted [&_svg]:h-8 [&_svg]:w-8 [&_svg]:text-site-blue-400">
                <NewsIcon />
                <span>Berita Manukan Wetan</span>
              </div>
            )}
          </div>
        </SiteContainer>
      </PageHero>

      <SiteContainer className="pt-9 pb-2 below-640:pt-7">
        <div className="grid grid-cols-[minmax(0,1fr)_348px] items-start gap-8 below-1024:grid-cols-1">
          <article
            className="min-w-0 rounded-[28px] border border-site-line bg-white px-[42px] pt-[38px] pb-7 below-640:rounded-3xl below-640:px-5 below-640:pt-6 below-640:pb-5 below-420:px-4 below-420:pt-5 below-420:pb-[18px]"
            data-reveal
          >
            <div
              className="article-body"
              dangerouslySetInnerHTML={{
                __html: contentHtml || '<p>Konten berita belum tersedia.</p>',
              }}
            />

            <div className="mt-[30px] border-t border-site-line-soft pt-[22px] below-640:mt-6 below-640:pt-[18px]">
              <Link
                to="/berita"
                className="inline-flex items-center gap-2 text-[13px] leading-[1.4] font-bold text-site-blue-600 transition-colors hover:text-site-blue-500 [&_svg]:h-[15px] [&_svg]:w-[15px] [&_svg]:shrink-0"
              >
                <ArrowLeftIcon />
                Kembali ke daftar berita
              </Link>
            </div>
          </article>

          <aside
            className="sticky top-[calc(var(--site-nav-offset)+18px)] min-w-0 below-1024:static"
            aria-label="Berita lainnya"
          >
            <div
              className="rounded-3xl border border-site-line bg-white px-[22px] pt-6 pb-[22px] below-640:px-[18px] below-640:pt-5 below-640:pb-[18px]"
              data-reveal
              style={revealDelay(80)}
            >
              <div>
                <Eyebrow>Berita Lainnya</Eyebrow>
                <h2 className="mt-2 text-[22px] leading-[1.25] font-extrabold tracking-[-0.02em] text-site-navy below-640:text-xl">
                  Kabar lainnya
                </h2>
              </div>

              {otherNews.length > 0 ? (
                <div className="mt-4 flex flex-col">
                  {otherNews.map((item, index) => (
                    <NewsRelatedCard key={item.id} news={item} delayMs={(index % 3) * 60} />
                  ))}
                </div>
              ) : otherLoading ? (
                <div className="mt-[18px] flex flex-col" aria-hidden="true">
                  {[0, 1, 2].map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-3 border-t border-site-line-soft py-3.5 first:border-t-0 first:pt-0"
                    >
                      <Skeleton
                        className="h-[86px] w-[86px] shrink-0 below-640:h-[76px] below-640:w-[76px] below-420:h-[68px] below-420:w-[68px]"
                        rounded="rounded-2xl below-640:rounded-[14px] below-420:rounded-[13px]"
                      />
                      <div className="flex min-w-0 flex-1 flex-col gap-[7px]">
                        <Skeleton className="h-2.5 w-[82px]" />
                        <Skeleton className="h-3 w-full" />
                        <Skeleton className="h-3 w-[68%]" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-[13px] leading-[1.6] text-site-slate">
                  Belum ada berita lainnya.
                </p>
              )}

              <Link
                to="/berita"
                className={ALL_NEWS_LINK_CLASS}
              >
                Lihat semua berita
                <ArrowRightIcon />
              </Link>
            </div>
          </aside>
        </div>
      </SiteContainer>
    </main>
  );
}

export default function BeritaDetail() {
  const { id } = useParams();
  const { data: news, isLoading: newsLoading, isError } = useNewsById(id);
  const { data: otherNews = [], isLoading: otherLoading } = useOtherNews(id);
  usePageMeta(news ? news.title : 'Detail Berita');
  const pageRef = useRef<HTMLDivElement>(null);

  const revealKey = [
    newsLoading,
    isError,
    news?.id ?? '',
    otherLoading,
    otherNews.map((item) => item.id).join(','),
  ].join('|');

  useScrollReveal(pageRef, revealKey, REVEAL_OPTIONS);

  return (
    <SiteLayout pageRef={pageRef}>
      {newsLoading ? (
        <NewsDetailSkeleton />
      ) : isError || !news ? (
        <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
          <SiteContainer className="pt-14 pb-6 below-640:pt-10">
            <StateCard
              className="mx-auto max-w-[720px]"
              title="Berita tidak ditemukan"
              description="Berita yang kamu cari tidak tersedia atau sudah dihapus."
            >
              <Link to="/berita" className={`${STATE_ACTION_CLASS} gap-2`}>
                <ArrowLeftIcon />
                Kembali ke Berita
              </Link>
            </StateCard>
          </SiteContainer>
        </main>
      ) : (
        <NewsDetailContent news={news} otherNews={otherNews} otherLoading={otherLoading} />
      )}
    </SiteLayout>
  );
}
