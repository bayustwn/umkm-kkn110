import { ADMIN_CARD_BASE_CLASS } from '@/components/admin/styles';

function SkeletonBar({ className }: { className: string }) {
  return <div className={`animate-pulse motion-reduce:animate-none rounded-lg bg-site-skeleton ${className}`} />;
}

export function NewsCardSkeleton() {
  return (
    <div className="flex w-full min-w-0 flex-row items-center gap-5">
      <div className="h-40 w-32 shrink-0 animate-pulse motion-reduce:animate-none rounded-xl bg-site-skeleton md:w-60" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <SkeletonBar className="h-4 w-20" />
        <SkeletonBar className="h-5 w-3/4" />
        <SkeletonBar className="h-4 w-full" />
        <SkeletonBar className="mt-1 h-4 w-16" />
      </div>
    </div>
  );
}

export function NewsGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="mt-8 grid w-full grid-cols-1 gap-5 md:grid-cols-2">
      {Array.from({ length: count }).map((_, i) => (
        <NewsCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function UmkmCardSkeleton() {
  return (
    <div className="flex w-full flex-col gap-2 rounded-2xl border border-site-line bg-white p-4">
      <div className="relative">
        <div className="h-60 w-full animate-pulse motion-reduce:animate-none rounded-xl bg-site-skeleton" />
        <div className="absolute top-3 left-3 h-6 w-20 animate-pulse motion-reduce:animate-none rounded-full bg-site-skeleton" />
      </div>
      <SkeletonBar className="mt-2 h-6 w-3/4" />
      <SkeletonBar className="h-4 w-full" />
      <SkeletonBar className="h-4 w-2/3" />
      <div className="my-3 space-y-3">
        <div className="flex items-center gap-2">
          <SkeletonBar className="h-4 w-4 rounded" />
          <SkeletonBar className="h-4 w-3/4" />
        </div>
        <div className="flex items-center gap-2">
          <SkeletonBar className="h-4 w-4 rounded" />
          <SkeletonBar className="h-4 w-24" />
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <div className="flex flex-col items-start gap-1">
          <SkeletonBar className="h-3 w-16" />
          <SkeletonBar className="h-5 w-20" />
        </div>
        <SkeletonBar className="h-8 w-16 rounded-full" />
      </div>
    </div>
  );
}

export function CategorySkeleton() {
  return (
    <div className="hidden h-fit w-[15%] shrink-0 md:sticky md:top-5 md:block">
      <SkeletonBar className="mb-5 h-6 w-32" />
      <div className="flex flex-col gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex flex-row items-center gap-2">
            <SkeletonBar className="h-4 w-4 rounded" />
            <SkeletonBar className="h-4 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function StatsCardSkeleton() {
  return (
    <div className={`${ADMIN_CARD_BASE_CLASS} bg-linear-to-t from-site-blue-25 to-white p-4 sm:p-5`}>
      <div className="flex items-start justify-between gap-2">
        <SkeletonBar className="mt-1 h-4 w-20 max-w-full" />
        <div className="h-8 w-8 shrink-0 animate-pulse rounded-lg bg-site-skeleton motion-reduce:animate-none sm:h-9 sm:w-9" />
      </div>
      <SkeletonBar className="mt-2.5 h-8 w-14 max-w-full sm:mt-3" />
      <div className="mt-3 hidden border-t border-site-line-soft pt-3 sm:block">
        <SkeletonBar className="h-3 w-32 max-w-full" />
      </div>
    </div>
  );
}

export function ListItemSkeleton() {
  return (
    <div className="flex items-center gap-3 px-5 py-3.5 sm:px-6">
      <div className="h-10 w-10 shrink-0 animate-pulse rounded-lg bg-site-skeleton motion-reduce:animate-none" />
      <div className="min-w-0 flex-1 space-y-2">
        <SkeletonBar className="h-4 w-3/5 sm:w-2/5" />
        <SkeletonBar className="h-3 w-4/5 sm:w-3/5" />
      </div>
      <SkeletonBar className="h-8 w-8 shrink-0 rounded-full" />
    </div>
  );
}

export function SectionSkeleton() {
  return (
    <div className={`${ADMIN_CARD_BASE_CLASS} overflow-hidden`}>
      <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-4 sm:px-6 sm:pt-6 sm:pb-5">
        <div className="min-w-0 space-y-2">
          <SkeletonBar className="h-5 w-36 max-w-full" />
          <SkeletonBar className="h-3.5 w-28 max-w-full" />
        </div>
        <SkeletonBar className="h-10 w-24 shrink-0 rounded-full" />
      </div>
      <div className="flex items-center justify-between border-y border-site-line bg-site-surface-soft px-5 py-2.5 sm:px-6">
        <SkeletonBar className="h-3 w-16" />
        <SkeletonBar className="hidden h-3 w-16 sm:block" />
      </div>
      <div className="divide-y divide-site-line">
        {[1, 2, 3].map((i) => (
          <ListItemSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function AdminFormSkeleton() {
  return (
    <div
      className="rounded-2xl border border-site-line bg-white p-5 md:p-6"
      role="status"
      aria-live="polite"
      aria-label="Memuat data formulir"
    >
      <div className="space-y-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <SkeletonBar className="h-4 w-28" />
            <SkeletonBar className="h-11 w-full rounded-xl" />
          </div>
        ))}
        <div className="flex items-center gap-3">
          <SkeletonBar className="h-11 w-32 rounded-full" />
          <SkeletonBar className="h-11 w-24 rounded-full" />
        </div>
      </div>
    </div>
  );
}
