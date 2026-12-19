import { getNewsText } from './newsContent';

export function getReadingTime(content: string): number {
  const words = getNewsText(content).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}
