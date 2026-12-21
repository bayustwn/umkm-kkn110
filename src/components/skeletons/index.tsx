import { LoaderCircle } from 'lucide-react';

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
    <div className="rounded-2xl border border-site-line bg-white p-6">
      <div className="flex items-center">
        <div className="animate-pulse motion-reduce:animate-none rounded-xl bg-site-skeleton p-3">
          <div className="h-6 w-6 animate-pulse motion-reduce:animate-none rounded bg-site-line" />
        </div>
        <div className="ml-4">
          <SkeletonBar className="mb-2 h-4 w-20" />
          <SkeletonBar className="h-8 w-12" />
        </div>
      </div>
    </div>
  );
}

export function ListItemSkeleton() {
  return (
    <div className="flex items-start gap-4">
      <div className="h-16 w-16 shrink-0 animate-pulse motion-reduce:animate-none rounded-xl bg-site-skeleton" />
      <div className="min-w-0 flex-1">
        <SkeletonBar className="mb-2 h-4 w-3/4" />
        <SkeletonBar className="mb-2 h-3 w-full" />
        <SkeletonBar className="h-3 w-1/2" />
      </div>
    </div>
  );
}

export function SectionSkeleton() {
  return (
    <div className="rounded-2xl border border-site-line bg-white p-5">
      <div className="mb-6 flex items-center justify-between">
        <SkeletonBar className="h-6 w-32" />
        <SkeletonBar className="h-4 w-20" />
      </div>
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <ListItemSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function FullPageLoader({ message = 'Memuat data...' }: { message?: string }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-site-surface"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-site-line bg-white px-8 py-7 shadow-[0_24px_54px_-36px_--alpha(var(--color-site-navy)/45%)]">
        <LoaderCircle
          className="h-10 w-10 animate-spin text-site-blue-500 motion-reduce:[animation-duration:2.4s]"
          aria-hidden="true"
        />
        <p className="text-sm font-semibold text-site-slate">{message}</p>
      </div>
    </div>
  );
}
