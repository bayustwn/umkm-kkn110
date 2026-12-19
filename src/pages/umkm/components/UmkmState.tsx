import type { ReactNode } from 'react';
import { SearchIcon } from '@/components/icons';

interface UmkmStateProps {
  title: string;
  description: string;
  tone?: 'empty' | 'error';
  icon?: ReactNode;
  children?: ReactNode;
}

export default function UmkmState({
  title,
  description,
  tone = 'empty',
  icon,
  children,
}: UmkmStateProps) {
  const isError = tone === 'error';

  return (
    <div
      className={`uk-state${isError ? ' uk-state-error' : ''}`}
      data-uk-reveal
      role={isError ? 'alert' : 'status'}
    >
      <span className="uk-state-icon" aria-hidden="true">
        {icon ?? (isError ? '!' : <SearchIcon />)}
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
      {children}
    </div>
  );
}
