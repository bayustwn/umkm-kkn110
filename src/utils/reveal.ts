import type { CSSProperties } from 'react';

export function revealDelay(delayMs: number): CSSProperties {
  return { '--reveal-delay': `${delayMs}ms` } as CSSProperties;
}
