import { SearchIcon } from '@/components/icons';
import type { ReactNode } from 'react';

interface NewsStateProps {
  title: string;
  description: string;
  tone?: 'empty' | 'error';
  children?: ReactNode;
}

export default function NewsState({
  title,
  description,
  tone = 'empty',
  children,
}: NewsStateProps) {
  const isError = tone === 'error';

  return (
    <div
      className={`news-state${isError ? ' news-state-error' : ''}`}
      data-news-reveal
      role={isError ? 'alert' : 'status'}
    >
      <span className="news-state-icon" aria-hidden="true">
        {isError ? '!' : <SearchIcon />}
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
      {children}
    </div>
  );
}
