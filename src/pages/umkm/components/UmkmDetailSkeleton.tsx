import PageHero from '@/components/site/PageHero';
import SiteContainer from '@/components/site/SiteContainer';
import Skeleton from '@/components/site/Skeleton';

export default function UmkmDetailSkeleton() {
  return (
    <main className="flex-1" aria-hidden="true">
      <PageHero mask={40}>
        <SiteContainer className="relative z-[2] pt-[30px] pb-10 below-640:pt-5 below-640:pb-7">
          <Skeleton className="h-4 w-[150px]" />

          <div className="mt-[22px] grid grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)] items-center gap-11 below-960:grid-cols-1 below-960:gap-8 below-640:mt-[18px] below-640:gap-6">
            <div>
              <Skeleton className="h-[26px] w-[110px]" rounded="rounded-full" />
              <Skeleton
                className="mt-4 h-[46px] w-[80%] max-w-[460px] below-640:h-9"
                rounded="rounded-xl"
              />
              <Skeleton className="mt-3.5 h-3.5 w-full max-w-[480px]" />
              <Skeleton className="mt-3.5 h-3.5 w-[60%] max-w-[480px]" />

              <div className="mt-[26px] flex flex-col gap-3">
                {[0, 1, 2].map((item) => (
                  <Skeleton key={item} className="h-4 w-[220px] max-w-[70%]" />
                ))}
              </div>

              <Skeleton
                className="mt-[30px] h-[52px] w-[220px] below-640:h-[50px] below-640:w-full"
                rounded="rounded-full"
              />
            </div>

            <Skeleton
              className="h-[400px] w-full border-[8px] border-white below-960:h-[340px] below-640:h-[260px] below-640:border-[6px]"
              rounded="rounded-[32px] below-640:rounded-[26px]"
            />
          </div>
        </SiteContainer>
      </PageHero>

      <SiteContainer className="pt-9 pb-2 below-640:pt-7">
        <Skeleton className="h-3 w-[120px]" />
        <Skeleton className="mt-3 mb-6 h-[30px] w-[280px] max-w-[70%]" />

        <div className="grid grid-cols-4 gap-5 below-1180:grid-cols-3 below-900:grid-cols-2 below-640:gap-3.5">
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="flex flex-col overflow-hidden rounded-3xl border border-site-line bg-white below-640:rounded-[20px]"
            >
              <Skeleton className="h-[180px] below-640:h-[140px]" rounded="rounded-none" />
              <div className="flex flex-col gap-2.5 px-[18px] pt-4 pb-[18px] below-640:px-3 below-640:pt-3 below-640:pb-3">
                <Skeleton className="h-4 w-[78%]" />
                <Skeleton className="h-3 w-full" />
                <div className="mt-2 flex items-end justify-between gap-3 below-640:flex-col below-640:items-stretch below-640:gap-2">
                  <div className="flex flex-col gap-1">
                    <Skeleton className="h-2.5 w-10" />
                    <Skeleton className="h-[18px] w-[82px]" />
                  </div>
                  <Skeleton
                    className="h-11 w-[116px] shrink-0 below-640:w-full"
                    rounded="rounded-full"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </SiteContainer>
    </main>
  );
}
