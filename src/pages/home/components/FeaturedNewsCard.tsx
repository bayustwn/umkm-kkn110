import { Link } from 'react-router-dom';
import type { News } from '@/types';
import { formatDate } from '@/utils/formatDate';
import { getNewsText } from '@/utils/newsContent';
import { getReadingTime } from '@/utils/readingTime';
import { ArrowUpRightIcon, CalendarIcon } from '@/components/icons';

interface FeaturedNewsCardProps {
  news: News;
}

export default function FeaturedNewsCard({ news }: FeaturedNewsCardProps) {
  return (
    <Link
      to={`/berita/${news.id}`}
      className="hp-featured-news"
      data-hp-reveal
      aria-label={`Baca berita: ${news.title}`}
    >
      {news.image ? (
        <img src={news.image} alt="" />
      ) : (
        <span className="hp-news-img-empty" aria-hidden="true" />
      )}
      <div className="hp-featured-content">
        <span className="hp-chip hp-chip-white">Terbaru</span>
        <h3>{news.title}</h3>
        <p>{getNewsText(news.content)}</p>
        <div className="hp-news-meta">
          <CalendarIcon />
          {formatDate(news.created_at)}
          <span className="hp-reading-time">
            {' '}
            · {getReadingTime(news.content)} menit baca
          </span>
        </div>
      </div>
      <span className="hp-arrow-circle" aria-hidden="true">
        <ArrowUpRightIcon />
      </span>
    </Link>
  );
}
