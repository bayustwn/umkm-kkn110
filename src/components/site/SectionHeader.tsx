import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightIcon } from '@/components/icons';
import Eyebrow from './Eyebrow';

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  headingId?: string;
  description?: string;
  linkTo?: string;
  linkLabel?: string;
  actions?: ReactNode;
  size?: 'default' | 'lg';
  spacing?: 'default' | 'compact';
  className?: string;
}

export default function SectionHeader({
  eyebrow,
  title,
  headingId,
  description,
  linkTo,
  linkLabel,
  actions,
  size = 'default',
  spacing = 'default',
  className = '',
}: SectionHeaderProps) {
  const isLarge = size === 'lg';
  const marginClass =
    spacing === 'compact'
      ? 'mb-5 below-640:mb-[18px]'
      : isLarge
        ? 'mb-8 below-640:mb-6'
        : 'mb-6 below-640:mb-5';

  return (
    <div
      className={`flex items-end justify-between gap-6 below-640:flex-col below-640:items-start below-640:gap-3 ${marginClass} ${className}`}
      data-reveal
    >
      <div className="min-w-0">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2
          id={headingId}
          className={
            isLarge
              ? 'mt-3 text-[34px] leading-[1.2] font-extrabold tracking-[-0.025em] text-site-navy below-640:text-[28px]'
              : 'mt-2.5 text-[30px] leading-[1.22] font-extrabold tracking-[-0.025em] text-site-navy below-640:text-[25px]'
          }
        >
          {title}
        </h2>
        {description && (
          <p className="mt-2 max-w-[600px] text-sm leading-[1.65] text-site-slate below-640:text-[13.5px]">
            {description}
          </p>
        )}
      </div>

      {linkTo && linkLabel && (
        <Link
          to={linkTo}
          className="inline-flex shrink-0 items-center gap-2 border-b-[1.5px] border-site-blue-500/25 pb-1 text-sm font-bold whitespace-nowrap text-site-blue-500 transition-colors hover:border-site-blue-500 hover:text-site-blue-600 [&_svg]:h-4 [&_svg]:w-4 below-640:text-[13.5px]"
        >
          {linkLabel}
          <ArrowRightIcon />
        </Link>
      )}

      {actions && <div className="flex shrink-0 items-center">{actions}</div>}
    </div>
  );
}
