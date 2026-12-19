import type { CSSProperties } from 'react';

export function revealDelay(delayMs: number): CSSProperties {
  return { '--hp-delay': `${delayMs}ms` } as CSSProperties;
}
