interface SkeletonProps {
  className?: string;
  rounded?: string;
}

export default function Skeleton({ className = '', rounded = 'rounded-[10px]' }: SkeletonProps) {
  return (
    <div
      className={`motion-safe:animate-site-pulse bg-site-skeleton ${rounded} ${className}`}
      aria-hidden="true"
    />
  );
}
