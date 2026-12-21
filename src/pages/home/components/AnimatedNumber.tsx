import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '@/utils/motion';

function formatCount(value: number): string {
  return value.toLocaleString('id-ID');
}

interface AnimatedNumberProps {
  value: number;
  loading?: boolean;
  duration?: number;
}

export default function AnimatedNumber({
  value,
  loading = false,
  duration = 1100,
}: AnimatedNumberProps) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (loading) {
      setDisplay(0);
      return;
    }

    if (prefersReducedMotion()) {
      setDisplay(value);
      return;
    }

    let frame = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    setDisplay(0);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, loading, duration]);

  const finalText = formatCount(value);

  return (
    <span className="inline-block tabular-nums" style={{ minWidth: `${finalText.length + 0.15}ch` }}>
      {loading ? '—' : formatCount(display)}
    </span>
  );
}
