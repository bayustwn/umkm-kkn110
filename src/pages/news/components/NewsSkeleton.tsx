import Skeleton from '@/components/site/Skeleton';

export default function NewsSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="grid grid-cols-2 gap-6 below-820:grid-cols-1">
        {[0, 1].map((item) => (
          <Skeleton
            key={item}
            className="h-[430px] below-960:h-[400px] below-640:h-[380px] below-420:h-[360px]"
            rounded="rounded-[28px] below-640:rounded-3xl"
          />
        ))}
      </div>

      <div className="mt-[54px] below-640:mt-[42px]">
        <Skeleton className="mb-3 h-3 w-[120px]" />
        <Skeleton className="mb-6 h-[30px] w-[280px] max-w-[70%]" />

        <div className="grid grid-cols-2 gap-6 below-900:grid-cols-1">
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="flex min-h-[240px] overflow-hidden rounded-3xl border border-site-line bg-white below-560:flex-col"
            >
              <Skeleton
                className="min-h-[240px] min-w-[190px] shrink-0 basis-[42%] below-560:h-[190px] below-560:min-h-0 below-560:w-full below-560:min-w-0 below-560:basis-auto"
                rounded="rounded-none"
              />
              <div className="flex min-w-0 flex-1 flex-col gap-2.5 p-[22px] below-560:p-[18px]">
                <Skeleton className="h-[22px] w-16" rounded="rounded-full" />
                <Skeleton className="h-4 w-[90%]" />
                <Skeleton className="h-3 w-[55%]" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-[72%]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
