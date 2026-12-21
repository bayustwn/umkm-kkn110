import type { ReactNode } from 'react';
import { ADMIN_SUBTITLE_CLASS, ADMIN_TITLE_CLASS } from './styles';

interface AdminPageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
}

export default function AdminPageHeader({ title, description, actions }: AdminPageHeaderProps) {
  return (
    <header className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="min-w-0">
        <h1 className={ADMIN_TITLE_CLASS}>{title}</h1>
        {description && <p className={ADMIN_SUBTITLE_CLASS}>{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
