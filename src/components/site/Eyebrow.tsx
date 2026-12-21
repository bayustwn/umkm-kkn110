import type { ReactNode } from 'react';
import { SITE_EYEBROW_CLASS } from './styles';

interface EyebrowProps {
  children: ReactNode;
  className?: string;
}

export default function Eyebrow({ children, className }: EyebrowProps) {
  return (
    <span className={className ? `${SITE_EYEBROW_CLASS} ${className}` : SITE_EYEBROW_CLASS}>
      {children}
    </span>
  );
}
