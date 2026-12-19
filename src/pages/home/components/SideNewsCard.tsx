import { Link } from 'react-router-dom';
import type { News } from '@/types';
import { formatDate } from '@/utils/formatDate';
import { revealDelay } from '../utils';
import { ArrowRightIcon, CalendarIcon } from '@/components/icons';

interface SideNewsCardProps {
  news: News;
  delayMs: number;
}

export default function SideNewsCard({ news, delayMs }: SideNewsCardProps) {
  return (
    <Link
      to={`/berita/${news.id}`}
      className="hp-news-item"
      data-hp-reveal
      style={revealDelay(delayMs)}
      aria-label={`Baca berita: ${news.title}`}
    >
      {news.image ? (
        <img src={news.image} alt="" />
      ) : (
        <span className="hp-news-placeholder" aria-hidden="true" />
      )}
      <div className="hp-news-body">
        <span className="hp-chip hp-chip-soft">Berita</span>
        <h4>{news.title}</h4>
        <div className="hp-meta">
          <CalendarIcon />
          {formatDate(news.created_at)}
        </div>
        <div className="hp-read">
          <span>Baca selengkapnya</span>
          <span className="hp-arrow-circle" aria-hidden="true">
            <ArrowRightIcon />
          </span>
        </div>
      </div>
    </Link>
  );
}
