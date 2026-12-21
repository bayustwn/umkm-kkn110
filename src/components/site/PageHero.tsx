import type { ReactNode } from 'react';

const MASK_CLASSES = {
  46: 'before:[mask-image:linear-gradient(90deg,transparent_46%,black_78%,transparent_100%)]',
  42: 'before:[mask-image:linear-gradient(90deg,transparent_42%,black_76%,transparent_100%)]',
  40: 'before:[mask-image:linear-gradient(90deg,transparent_40%,black_72%,transparent_100%)]',
  52: 'before:[mask-image:linear-gradient(90deg,transparent_52%,black_78%,transparent_100%)]',
} as const;

const PAGE_HERO_BASE_CLASS =
  "relative -mt-[var(--site-nav-offset)] overflow-hidden bg-[linear-gradient(180deg,var(--color-site-hero-from)_0%,var(--color-site-hero-via)_62%,var(--color-site-hero-to)_100%)] pt-[var(--site-nav-offset)] before:pointer-events-none before:absolute before:inset-0 before:bg-[radial-gradient(var(--color-site-dot)_1.3px,transparent_1.3px)] before:bg-[length:20px_20px] before:content-['']";

interface PageHeroProps {
  children: ReactNode;
  mask?: keyof typeof MASK_CLASSES;
  dotOpacityClassName?: string;
  className?: string;
}

export default function PageHero({
  children,
  mask = 46,
  dotOpacityClassName = 'before:opacity-55',
  className = '',
}: PageHeroProps) {
  return (
    <section
      className={`${PAGE_HERO_BASE_CLASS} ${dotOpacityClassName} ${MASK_CLASSES[mask]} ${className}`}
    >
      {children}
    </section>
  );
}
