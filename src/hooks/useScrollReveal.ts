import { useEffect, type RefObject } from 'react';
import { prefersReducedMotion } from '@/utils/motion';

interface ScrollRevealOptions {
  selector?: string;
  revealedClass?: string;
  threshold?: number;
  rootMargin?: string;
}

export function useScrollReveal(
  rootRef: RefObject<HTMLElement | null>,
  refreshKey: string,
  {
    selector = '[data-reveal]',
    revealedClass = 'is-revealed',
    threshold = 0.08,
    rootMargin = '0px 0px -8% 0px',
  }: ScrollRevealOptions = {},
) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const nodes = Array.from(root.querySelectorAll<HTMLElement>(selector)).filter(
      (node) => !node.classList.contains(revealedClass),
    );
    if (nodes.length === 0) return;

    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      nodes.forEach((node) => node.classList.add(revealedClass));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add(revealedClass);
          observer.unobserve(entry.target);
        });
      },
      { threshold, rootMargin },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [rootRef, refreshKey, selector, revealedClass, threshold, rootMargin]);
}
