import { Link } from 'react-router-dom';
import type { News } from '@/types';
import { formatDate } from '@/utils/formatDate';
import { getNewsText } from '@/utils/newsContent';
import { getReadingTime } from '@/utils/readingTime';
import { ArrowUpRightIcon, CalendarIcon } from '@/components/icons';
import { newsRevealDelay } from '../utils';

interface NewsSpotlightCardProps {
  news: News;
  badge: string;
  delayMs?: number;
}

export default function NewsSpotlightCard({
  news,
  badge,
  delayMs = 0,
}: NewsSpotlightCardProps) {
  return (
    <Link
      to={`/berita/${news.id}`}
      className="news-spotlight"
      data-news-reveal
      style={newsRevealDelay(delayMs)}
      aria-label={`Baca berita: ${news.title}`}
    >
      {news.image ? (
        <img src={news.image} alt="" />
      ) : (
        <span className="news-spotlight-empty" aria-hidden="true" />
      )}

      <div className="news-spotlight-content">
        <span className="news-chip news-chip-white">{badge}</span>
        <h3>{news.title}</h3>
        <p>{getNewsText(news.content)}</p>
        <div className="news-meta news-meta-light">
          <CalendarIcon />
          <span>{formatDate(news.created_at)}</span>
          <span>· {getReadingTime(news.content)} menit baca</span>
        </div>
      </div>

      <span className="news-arrow news-arrow-glass" aria-hidden="true">
        <ArrowUpRightIcon />
      </span>
    </Link>
  );
}
