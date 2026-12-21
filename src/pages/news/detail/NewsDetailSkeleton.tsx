import PageHero from '@/components/site/PageHero';
import SiteContainer from '@/components/site/SiteContainer';
import Skeleton from '@/components/site/Skeleton';

export default function NewsDetailSkeleton() {
  return (
    <main className="flex-1" aria-hidden="true">
      <PageHero mask={42}>
        <SiteContainer className="relative z-[2] pt-[30px] pb-10 below-960:pt-7 below-960:pb-9 below-640:pt-5 below-640:pb-7">
          <Skeleton className="h-4 w-[150px]" />

          <div className="mt-6 max-w-[980px] below-640:mt-[18px]">
            <Skeleton className="h-[22px] w-16" rounded="rounded-full" />
            <Skeleton className="mt-4 h-[34px] w-[92%]" />
            <Skeleton className="mt-2.5 h-[34px] w-[64%]" />
            <div className="mt-5 flex flex-wrap items-center gap-3 below-640:mt-4">
              <Skeleton className="h-3 w-[150px] max-w-[66%]" />
              <Skeleton className="h-3 w-[100px]" />
            </div>
          </div>

          <Skeleton
            className="mt-8 h-[480px] w-full border-[8px] border-white below-1180:h-[440px] below-960:h-[380px] below-640:mt-6 below-640:h-[240px] below-640:border-[6px]"
            rounded="rounded-[32px] below-640:rounded-[26px]"
          />
        </SiteContainer>
      </PageHero>

      <SiteContainer className="pt-9 pb-2 below-640:pt-7">
        <div className="grid grid-cols-[minmax(0,1fr)_348px] items-start gap-8 below-1024:grid-cols-1">
          <div className="min-w-0 rounded-[28px] border border-site-line bg-white px-[42px] pt-[38px] pb-7 below-640:rounded-3xl below-640:px-5 below-640:pt-6 below-640:pb-5 below-420:px-4 below-420:pt-5 below-420:pb-[18px]">
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="mt-3.5 h-3.5 w-full" />
            <Skeleton className="mt-3.5 h-3.5 w-[72%]" />
            <Skeleton className="mt-3.5 h-3.5 w-full" />
            <Skeleton className="mt-3.5 h-3.5 w-[72%]" />

            <div className="mt-[30px] border-t border-site-line-soft pt-[22px] below-640:mt-6 below-640:pt-[18px]">
              <Skeleton className="h-3.5 w-[150px]" />
            </div>
          </div>

          <div className="rounded-3xl border border-site-line bg-white px-[22px] pt-6 pb-[22px] below-640:px-[18px] below-640:pt-5 below-640:pb-[18px]">
            <Skeleton className="h-[11px] w-[110px]" />
            <Skeleton className="mt-2.5 h-[22px] w-[170px]" />

            <div className="mt-[18px] flex flex-col">
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 border-t border-site-line-soft py-3.5 first:border-t-0 first:pt-0"
                >
                  <Skeleton
                    className="h-[86px] w-[86px] shrink-0 below-640:h-[76px] below-640:w-[76px] below-420:h-[68px] below-420:w-[68px]"
                    rounded="rounded-2xl below-640:rounded-[14px] below-420:rounded-[13px]"
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-[7px]">
                    <Skeleton className="h-2.5 w-[82px]" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-[68%]" />
                  </div>
                </div>
              ))}
            </div>

            <Skeleton className="mt-4 h-11 w-full" rounded="rounded-full" />
          </div>
        </div>
      </SiteContainer>
    </main>
  );
}
