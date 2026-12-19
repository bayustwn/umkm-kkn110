import { Fragment } from 'react';
import AnimatedNumber from './AnimatedNumber';

export interface HeroStat {
  label: string;
  value: number;
}

interface HeroStatsProps {
  stats: HeroStat[];
  loading: boolean;
}

export default function HeroStats({ stats, loading }: HeroStatsProps) {
  return (
    <div className="hp-hero-stats">
      {stats.map((stat, index) => (
        <Fragment key={stat.label}>
          {index > 0 && <div className="hp-stat-divider" aria-hidden="true" />}
          <div className="hp-stat">
            <div className="hp-stat-num">
              <AnimatedNumber value={stat.value} loading={loading} />
            </div>
            <div className="hp-stat-lbl">{stat.label}</div>
          </div>
        </Fragment>
      ))}
    </div>
  );
}
