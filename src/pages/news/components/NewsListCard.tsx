import { Link } from 'react-router-dom';
import type { News } from '@/types';
import { formatDate } from '@/utils/formatDate';
import { getNewsText } from '@/utils/newsContent';
import { getReadingTime } from '@/utils/readingTime';
import { ArrowRightIcon, CalendarIcon } from '@/components/icons';
import { newsRevealDelay } from '../utils';

interface NewsListCardProps {
  news: News;
  delayMs?: number;
}

export default function NewsListCard({ news, delayMs = 0 }: NewsListCardProps) {
  return (
    <Link
      to={`/berita/${news.id}`}
      className="news-card"
      data-news-reveal
      style={newsRevealDelay(delayMs)}
      aria-label={`Baca berita: ${news.title}`}
    >
      <div className="news-card-media">
        {news.image ? (
          <img src={news.image} alt="" loading="lazy" />
        ) : (
          <span className="news-card-empty" aria-hidden="true" />
        )}
      </div>

      <div className="news-card-body">
        <span className="news-chip news-chip-soft">Berita</span>
        <h3>{news.title}</h3>
        <div className="news-card-meta">
          <CalendarIcon />
          <span>{formatDate(news.created_at)}</span>
          <span>· {getReadingTime(news.content)} menit baca</span>
        </div>
        <p>{getNewsText(news.content)}</p>
        <div className="news-card-foot">
          <span className="news-read">Baca selengkapnya</span>
          <span className="news-arrow news-arrow-soft" aria-hidden="true">
            <ArrowRightIcon />
          </span>
        </div>
      </div>
    </Link>
  );
}
