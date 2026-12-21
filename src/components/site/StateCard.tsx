import type { ReactNode } from 'react';
import { SearchIcon } from '@/components/icons';

interface StateCardProps {
  title: string;
  description: string;
  tone?: 'empty' | 'error';
  icon?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export default function StateCard({
  title,
  description,
  tone = 'empty',
  icon,
  children,
  className = '',
}: StateCardProps) {
  const isError = tone === 'error';

  return (
    <div
      className={`flex flex-col items-center justify-center rounded-3xl border border-dashed border-site-line-strong bg-white px-6 py-[52px] text-center below-640:px-5 below-640:py-10 ${className}`}
      data-reveal
      role={isError ? 'alert' : 'status'}
    >
      <span
        className={`mb-4 flex h-14 w-14 items-center justify-center rounded-full text-[22px] font-extrabold [&_svg]:h-6 [&_svg]:w-6 ${
          isError ? 'bg-site-red-soft text-site-red-strong' : 'bg-site-blue-100 text-site-blue-500'
        }`}
        aria-hidden="true"
      >
        {icon ?? (isError ? '!' : <SearchIcon />)}
      </span>
      <h3 className="text-xl leading-[1.3] font-extrabold tracking-[-0.015em] text-site-navy below-640:text-lg">
        {title}
      </h3>
      <p className="mt-2 max-w-[440px] text-sm leading-[1.65] text-site-slate below-640:text-[13.5px]">
        {description}
      </p>
      {children}
    </div>
  );
}
