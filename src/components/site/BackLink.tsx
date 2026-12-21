import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftIcon } from '@/components/icons';
import { revealDelay } from '@/utils/reveal';

interface BackLinkProps {
  to: string;
  children: ReactNode;
  delayMs?: number;
}

export default function BackLink({ to, children, delayMs = 0 }: BackLinkProps) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-2 text-[13px] leading-[1.4] font-bold text-site-blue-600 transition-colors hover:text-site-blue-500 [&_svg]:h-4 [&_svg]:w-4 [&_svg]:shrink-0"
      data-reveal
      style={revealDelay(delayMs)}
    >
      <ArrowLeftIcon />
      {children}
    </Link>
  );
}
