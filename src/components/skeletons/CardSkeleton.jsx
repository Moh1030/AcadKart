export default function CardSkeleton() {
  return (
    <div className="card p-0 overflow-hidden">
      <div className="aspect-[4/3] w-full animate-shimmer" />
      <div className="perforation" />
      <div className="p-3.5 space-y-2.5">
        <div className="h-4 w-3/4 rounded-md animate-shimmer" />
        <div className="h-3 w-1/2 rounded-md animate-shimmer" />
        <div className="flex items-center justify-between pt-2">
          <div className="h-6 w-20 rounded-md animate-shimmer" />
          <div className="h-3 w-12 rounded-md animate-shimmer" />
        </div>
      </div>
    </div>
  );
}

export function CardSkeletonGrid({ count = 4 }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}
