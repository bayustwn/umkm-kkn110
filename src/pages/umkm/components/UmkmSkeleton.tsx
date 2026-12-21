import Skeleton from '@/components/site/Skeleton';

export default function UmkmSkeleton() {
  return (
    <div aria-hidden="true">
      <Skeleton className="h-3 w-[120px]" />
      <Skeleton className="mt-3 mb-6 h-[30px] w-[280px] max-w-[70%]" />

      <div className="grid grid-cols-3 gap-[22px] below-1120:grid-cols-2 below-640:gap-[18px] below-560:grid-cols-1">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col overflow-hidden rounded-3xl border border-site-line bg-white"
          >
            <Skeleton className="h-[188px] below-640:h-[168px]" rounded="rounded-none" />
            <div className="flex flex-col gap-2.5 p-[18px]">
              <Skeleton className="h-4 w-[72%]" />
              <Skeleton className="h-3 w-[56%]" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-[68%]" />
              <div className="mt-2.5 flex items-center justify-between border-t border-site-line-soft pt-4">
                <div>
                  <Skeleton className="h-2.5 w-14" />
                  <Skeleton className="mt-[7px] h-[18px] w-[88px]" />
                </div>
                <Skeleton className="h-10 w-10 shrink-0" rounded="rounded-full" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function UmkmSidebarSkeleton() {
  return (
    <div className="rounded-3xl border border-site-line bg-white px-5 py-[22px]" aria-hidden="true">
      <Skeleton className="h-3 w-[120px]" />
      <Skeleton className="mt-2.5 mb-[18px] h-5 w-[150px]" />
      <div className="flex flex-col gap-3">
        {Array.from({ length: 8 }).map((_, index) => (
          <Skeleton key={index} className="h-[30px] w-full" rounded="rounded-xl" />
        ))}
      </div>
    </div>
  );
}
