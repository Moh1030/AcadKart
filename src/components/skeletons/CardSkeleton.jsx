export default function CardSkeleton() {
  return (
    <div className="card border border-gray-100 bg-white overflow-hidden p-4 space-y-3">
      {/* Image Block Shimmer */}
      <div className="aspect-square w-full rounded-2xl animate-shimmer bg-gray-200" />
      {/* Title Shimmer */}
      <div className="h-5 w-3/4 rounded-lg animate-shimmer bg-gray-200" />
      {/* Subtitle / Details Shimmer */}
      <div className="h-4 w-1/2 rounded-lg animate-shimmer bg-gray-200" />
      {/* Bottom Row (Price/CTA) Shimmer */}
      <div className="flex items-center justify-between pt-2">
        <div className="h-6 w-1/3 rounded-lg animate-shimmer bg-gray-200" />
        <div className="h-4 w-1/4 rounded-lg animate-shimmer bg-gray-200" />
      </div>
    </div>
  );
}

export function CardSkeletonGrid({ count = 4 }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}
