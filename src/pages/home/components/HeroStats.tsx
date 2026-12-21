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
    <div
      className="mt-[46px] flex items-center gap-[34px] motion-safe:animate-hp-rise below-640:mt-9 below-640:flex-wrap below-640:gap-x-[22px] below-640:gap-y-[18px] below-365:gap-3.5"
      style={{ animationDelay: '380ms' }}
    >
      {stats.map((stat, index) => (
        <Fragment key={stat.label}>
          {index > 0 && (
            <div
              className="h-[38px] w-px bg-site-line-strong below-640:h-8 below-365:hidden"
              aria-hidden="true"
            />
          )}
          <div className="flex flex-col gap-[3px]">
            <div className="text-[28px] leading-[1.2] font-extrabold tracking-[-0.03em] text-site-navy below-640:text-2xl">
              <AnimatedNumber value={stat.value} loading={loading} />
            </div>
            <div className="text-[12.5px] font-semibold text-site-slate below-640:text-[11.5px] below-365:text-[10.5px] below-365:tracking-[-0.01em]">
              {stat.label}
            </div>
          </div>
        </Fragment>
      ))}
    </div>
  );
}
