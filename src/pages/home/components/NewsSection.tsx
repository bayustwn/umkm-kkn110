import type { News } from '@/types';
import FeaturedNewsCard from './FeaturedNewsCard';
import NewsSkeleton from './NewsSkeleton';
import SectionHeader from './SectionHeader';
import SideNewsCard from './SideNewsCard';

interface NewsSectionProps {
  newsItems: News[];
  isLoading: boolean;
}

export default function NewsSection({ newsItems, isLoading }: NewsSectionProps) {
  const featuredNews = newsItems[0];
  const sideNews = newsItems.slice(1, 3);

  return (
    <section className="hp-news" aria-labelledby="hp-news-heading">
      <div className="hp-container">
        <SectionHeader
          eyebrow="Berita & Kegiatan"
          title="Kabar terbaru dari Manukan Wetan"
          headingId="hp-news-heading"
          linkTo="/berita"
          linkLabel="Lihat semua berita"
        />

        {isLoading ? (
          <NewsSkeleton />
        ) : featuredNews ? (
          <div className={`hp-news-grid${sideNews.length === 0 ? ' single' : ''}`}>
            <FeaturedNewsCard news={featuredNews} />

            {sideNews.length > 0 && (
              <div className="hp-side-news">
                {sideNews.map((news, index) => (
                  <SideNewsCard key={news.id} news={news} delayMs={(index + 1) * 90} />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="hp-empty">Belum ada berita yang dipublikasikan.</div>
        )}
      </div>
    </section>
  );
}
