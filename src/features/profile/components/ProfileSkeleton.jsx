export default function ProfileSkeleton() {
  return (
    <div className="max-w-4xl mx-auto px-4 md:px-12 py-6 space-y-8">
      {/* Profile Header Shimmer */}
      <div className="card p-6 md:p-8 bg-white flex flex-col md:flex-row items-center gap-6">
        <div className="w-24 h-24 rounded-full bg-gray-200 animate-shimmer shrink-0" />
        <div className="flex-1 space-y-3 text-center md:text-left w-full">
          <div className="h-7 w-1/3 rounded-xl bg-gray-200 animate-shimmer mx-auto md:mx-0" />
          <div className="h-4 w-1/4 rounded-lg bg-gray-200 animate-shimmer mx-auto md:mx-0" />
          <div className="h-4 w-1/2 rounded-lg bg-gray-200 animate-shimmer mx-auto md:mx-0" />
        </div>
      </div>

      {/* Tabs Row Shimmer */}
      <div className="flex gap-4 border-b border-gray-100 pb-2">
        <div className="h-8 w-24 rounded-lg bg-gray-200 animate-shimmer" />
        <div className="h-8 w-24 rounded-lg bg-gray-200 animate-shimmer" />
      </div>

      {/* Listings Grid Shimmer */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="card p-4 space-y-3">
            <div className="aspect-square w-full rounded-2xl bg-gray-200 animate-shimmer" />
            <div className="h-5 w-3/4 rounded bg-gray-200 animate-shimmer" />
            <div className="h-4 w-1/2 rounded bg-gray-200 animate-shimmer" />
          </div>
        ))}
      </div>
    </div>
  );
}
