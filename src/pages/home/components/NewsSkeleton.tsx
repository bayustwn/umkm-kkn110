import Skeleton from '@/components/site/Skeleton';

export default function NewsSkeleton() {
  return (
    <div
      className="grid grid-cols-[1.24fr_0.96fr] items-stretch gap-[26px] below-1100:grid-cols-1 below-640:gap-[18px]"
      aria-hidden="true"
    >
      <Skeleton
        className="h-[452px] below-640:h-[420px]"
        rounded="rounded-[28px] below-640:rounded-3xl"
      />
      <div className="flex min-w-0 flex-col gap-5">
        {[0, 1].map((item) => (
          <Skeleton
            key={item}
            className="min-h-[180px] flex-1 below-1100:flex-none"
            rounded="rounded-3xl below-640:rounded-[20px]"
          />
        ))}
      </div>
    </div>
  );
}
