import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import Footer from '@/components/layout/Footer';
import Navbar from '@/components/layout/Navbar';
import { useNewsById, useOtherNews } from '@/hooks/useNews';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { formatDate } from '@/utils/formatDate';
import { getReadingTime } from '@/utils/readingTime';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarIcon,
  NewsIcon,
} from '@/components/icons';
import type { News } from '@/types';
import NewsState from '../components/NewsState';
import { newsRevealDelay } from '../utils';
import NewsDetailSkeleton from './NewsDetailSkeleton';
import '../news.css';
import './news-detail.css';

const REVEAL_OPTIONS = { selector: '[data-news-reveal]' } as const;

function getParagraphs(content: string): string[] {
  return content
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

interface RelatedNewsItemProps {
  news: News;
  delayMs: number;
}

function RelatedNewsItem({ news, delayMs }: RelatedNewsItemProps) {
  return (
    <Link
      to={`/berita/${news.id}`}
      className="newsd-related"
      data-news-reveal
      style={newsRevealDelay(delayMs)}
      aria-label={`Baca berita: ${news.title}`}
    >
      <span className="newsd-related-media">
        {news.image ? (
          <img src={news.image} alt="" loading="lazy" />
        ) : (
          <span className="newsd-related-empty" aria-hidden="true" />
        )}
      </span>
      <span className="newsd-related-body">
        <span className="newsd-related-date">{formatDate(news.created_at)}</span>
        <span className="newsd-related-title">{news.title}</span>
      </span>
    </Link>
  );
}

function NewsDetailContent({
  news,
  otherNews,
  otherLoading,
}: {
  news: News;
  otherNews: News[];
  otherLoading: boolean;
}) {
  const paragraphs = getParagraphs(news.content);
  const readingTime = getReadingTime(news.content);

  return (
    <main className="newsd-main">
      <section className="newsd-hero">
        <div className="site-container newsd-hero-inner">
          <Link to="/berita" className="newsd-back" data-news-reveal>
            <ArrowLeftIcon />
            Kembali ke Berita
          </Link>

          <div className="newsd-hero-grid">
            <div className="newsd-hero-copy" data-news-reveal>
              <span className="news-chip news-chip-soft">Berita</span>
              <h1>{news.title}</h1>
              <div className="newsd-hero-meta">
                <span>
                  <CalendarIcon />
                  {formatDate(news.created_at)}
                </span>
                <span className="newsd-meta-dot" aria-hidden="true" />
                <span>{readingTime} menit baca</span>
              </div>
            </div>

            <div className="newsd-hero-media" data-news-reveal style={newsRevealDelay(120)}>
              {news.image ? (
                <img src={news.image} alt={news.title} />
              ) : (
                <div className="newsd-hero-empty">
                  <NewsIcon />
                  <span>Berita Manukan Wetan</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="site-container newsd-content">
        <div className="newsd-layout">
          <article className="newsd-article" data-news-reveal>
            <div className="newsd-article-body">
              {paragraphs.length > 0 ? (
                paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
              ) : (
                <p>Konten berita belum tersedia.</p>
              )}
            </div>

            <div className="newsd-article-foot">
              <Link to="/berita" className="newsd-foot-link">
                <ArrowLeftIcon />
                Kembali ke daftar berita
              </Link>
            </div>
          </article>

          <aside className="newsd-sidebar" aria-label="Berita lainnya">
            <div className="newsd-side-card" data-news-reveal style={newsRevealDelay(80)}>
              <div className="newsd-side-head">
                <span className="news-eyebrow">Berita Lainnya</span>
                <h2>Kabar lainnya</h2>
              </div>

              {otherNews.length > 0 ? (
                <div className="newsd-related-list">
                  {otherNews.map((item, index) => (
                    <RelatedNewsItem key={item.id} news={item} delayMs={(index % 3) * 60} />
                  ))}
                </div>
              ) : otherLoading ? (
                <div className="newsd-related-list newsd-related-skeleton" aria-hidden="true">
                  {[0, 1, 2].map((item) => (
                    <div key={item} className="newsd-skel-related">
                      <div className="news-skel newsd-skel-related-media" />
                      <div className="newsd-skel-related-body">
                        <div className="news-skel newsd-skel-related-date" />
                        <div className="news-skel newsd-skel-related-title" />
                        <div className="news-skel newsd-skel-related-title newsd-skel-related-title-short" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="newsd-related-empty-text">Belum ada berita lainnya.</p>
              )}

              <Link to="/berita" className="newsd-all-link">
                Lihat semua berita
                <ArrowRightIcon />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default function BeritaDetail() {
  const { id } = useParams();
  const { data: news, isLoading: newsLoading, isError } = useNewsById(id);
  const { data: otherNews = [], isLoading: otherLoading } = useOtherNews(id);
  const pageRef = useRef<HTMLDivElement>(null);

  const revealKey = [
    newsLoading,
    isError,
    news?.id ?? '',
    otherLoading,
    otherNews.map((item) => item.id).join(','),
  ].join('|');

  useScrollReveal(pageRef, revealKey, REVEAL_OPTIONS);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  return (
    <div className="site-page news-page newsd-page news-anim-ready" ref={pageRef}>
      <Navbar />
      {newsLoading ? (
        <NewsDetailSkeleton />
      ) : isError || !news ? (
        <main className="newsd-main">
          <div className="site-container newsd-state-wrap">
            <NewsState
              title="Berita tidak ditemukan"
              description="Berita yang kamu cari tidak tersedia atau sudah dihapus."
            >
              <Link to="/berita" className="news-state-btn newsd-state-btn">
                <ArrowLeftIcon />
                Kembali ke Berita
              </Link>
            </NewsState>
          </div>
        </main>
      ) : (
        <NewsDetailContent news={news} otherNews={otherNews} otherLoading={otherLoading} />
      )}
      <Footer />
    </div>
  );
}
