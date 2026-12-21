import type { ReactNode } from 'react';
import { SITE_CONTAINER_CLASS } from './styles';

interface SiteContainerProps {
  children: ReactNode;
  className?: string;
}

export default function SiteContainer({ children, className }: SiteContainerProps) {
  return (
    <div className={className ? `${SITE_CONTAINER_CLASS} ${className}` : SITE_CONTAINER_CLASS}>
      {children}
    </div>
  );
}
