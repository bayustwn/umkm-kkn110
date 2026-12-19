import type { CSSProperties } from 'react';

export function newsRevealDelay(delayMs: number): CSSProperties {
  return { '--news-delay': `${delayMs}ms` } as CSSProperties;
}
