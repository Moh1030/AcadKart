/**
 * Renders the loading skeleton view for the Product Detail page.
 */
export default function ProductDetailSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-12 space-y-8 text-left">
      <div className="h-6 w-1/4 rounded bg-gray-200 animate-shimmer" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="aspect-square w-full rounded-3xl bg-gray-200 animate-shimmer" />
        <div className="space-y-6">
          <div className="h-10 w-3/4 rounded-xl bg-gray-200 animate-shimmer" />
          <div className="h-6 w-1/4 rounded-lg bg-gray-200 animate-shimmer" />
          <div className="h-20 w-full rounded-2xl bg-gray-200 animate-shimmer" />
          <div className="h-12 w-full rounded-2xl bg-gray-200 animate-shimmer" />
        </div>
      </div>
    </div>
  );
}
