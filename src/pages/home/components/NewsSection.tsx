import type { News } from '@/types';
import NewsRowCard from '@/components/site/NewsRowCard';
import NewsSpotlightCard from '@/components/site/NewsSpotlightCard';
import SectionHeader from '@/components/site/SectionHeader';
import { SITE_CONTAINER_CLASS } from '@/components/site/styles';
import NewsSkeleton from './NewsSkeleton';

interface NewsSectionProps {
  newsItems: News[];
  isLoading: boolean;
}

export default function NewsSection({ newsItems, isLoading }: NewsSectionProps) {
  const featuredNews = newsItems[0];
  const sideNews = newsItems.slice(1, 3);

  return (
    <section className="pt-11 pb-3 below-640:pt-9 below-640:pb-2" aria-labelledby="hp-news-heading">
      <div className={SITE_CONTAINER_CLASS}>
        <SectionHeader
          eyebrow="Berita & Kegiatan"
          title="Kabar terbaru dari Manukan Wetan"
          headingId="hp-news-heading"
          linkTo="/berita"
          linkLabel="Lihat semua berita"
          size="lg"
        />

        {isLoading ? (
          <NewsSkeleton />
        ) : featuredNews ? (
          <div
            className={`grid items-stretch gap-[26px] below-640:gap-[18px] ${
              sideNews.length === 0
                ? 'grid-cols-1'
                : 'grid-cols-[1.24fr_0.96fr] below-1100:grid-cols-1'
            }`}
          >
            <NewsSpotlightCard news={featuredNews} badge="Terbaru" variant="home" />

            {sideNews.length > 0 && (
              <div className="flex min-w-0 flex-col gap-5 [&>*:only-child]:flex-none">
                {sideNews.map((news, index) => (
                  <NewsRowCard
                    key={news.id}
                    news={news}
                    variant="side"
                    delayMs={(index + 1) * 90}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="col-span-full rounded-3xl border border-site-line bg-white px-6 py-11 text-center text-[14.5px] font-medium text-site-slate">
            Belum ada berita yang dipublikasikan.
          </div>
        )}
      </div>
    </section>
  );
}
