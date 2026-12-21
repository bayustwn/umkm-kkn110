import Skeleton from '@/components/site/Skeleton';

export default function UmkmSkeleton() {
  return (
    <>
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-3xl border border-site-line bg-white"
          aria-hidden="true"
        >
          <Skeleton
            className="h-[188px] below-640:h-[168px] below-520:h-[196px]"
            rounded="rounded-none"
          />
          <div className="px-[18px] pt-[18px] pb-4 below-640:px-3.5 below-640:pt-4 below-640:pb-3.5">
            <Skeleton className="h-5 w-[68%]" />
            <Skeleton className="mt-3 h-3.5 w-[54%]" />
            <Skeleton className="mt-[13px] h-6 w-[74%]" rounded="rounded-full" />
            <div className="mt-[18px] flex items-center justify-between border-t border-site-line-soft pt-3.5">
              <div>
                <Skeleton className="h-2.5 w-[58px]" />
                <Skeleton className="mt-[7px] h-[18px] w-[88px]" />
              </div>
              <Skeleton className="h-10 w-10 shrink-0 below-640:h-9 below-640:w-9" rounded="rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </>
  );
}
