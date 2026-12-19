import type { CSSProperties } from 'react';

export function umkmRevealDelay(delayMs: number): CSSProperties {
  return { '--uk-delay': `${delayMs}ms` } as CSSProperties;
}
