/**
 * Mirroring loading skeleton for the "Museum Placard" ProductDetail layout.
 */
export default function ProductDetailSkeleton() {
  return (
    <div className="page-container py-[clamp(1rem,3vw,3rem)] text-left" aria-busy="true" aria-label="Loading listing">
      {/* Breadcrumb line */}
      <div className="h-4 w-56 rounded bg-plum/10 animate-shimmer mb-6" />

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-8 lg:gap-x-[clamp(2rem,5vw,6rem)] items-start">
        {/* Left: thumbnails + framed print */}
        <div className="flex flex-col xl:flex-row gap-3 lg:gap-4 items-start">
          <div className="order-2 xl:order-1 flex xl:flex-col gap-2.5 shrink-0">
            {[0, 1, 2].map((i) => (
              <div key={i} className="w-16 h-16 rounded-[10px] bg-plum/10 animate-shimmer" />
            ))}
          </div>
          <div className="order-1 xl:order-2 flex-1 w-full rounded-[18px] border border-plum/20 bg-mint/20 p-3">
            <div className="aspect-square lg:aspect-[4/5] w-full rounded-[10px] bg-plum/10 animate-shimmer lg:max-h-[calc(100svh-var(--header-h)-6.75rem)] mx-auto" />
          </div>
        </div>

        {/* Right: placard */}
        <div className="divide-y divide-plum/15">
          <div className="pb-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="h-3.5 w-36 rounded bg-plum/10 animate-shimmer" />
              <div className="flex gap-2">
                <div className="w-11 h-11 rounded-full bg-plum/10 animate-shimmer" />
                <div className="w-11 h-11 rounded-full bg-plum/10 animate-shimmer" />
              </div>
            </div>
            <div className="space-y-2.5">
              <div className="h-9 w-11/12 rounded-lg bg-plum/10 animate-shimmer" />
              <div className="h-9 w-2/3 rounded-lg bg-plum/10 animate-shimmer" />
            </div>
            <div className="h-8 w-32 rounded-lg bg-plum/10 animate-shimmer" />
          </div>

          {/* Condition meter */}
          <div className="py-5 space-y-2.5">
            <div className="flex justify-between">
              <div className="h-3 w-20 rounded bg-plum/10 animate-shimmer" />
              <div className="h-3 w-16 rounded bg-plum/10 animate-shimmer" />
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="h-[6px] rounded-[3px] bg-plum/10 animate-shimmer" />
              ))}
            </div>
          </div>

          {/* 4 spec rows */}
          <div className="divide-y divide-plum/15">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="grid grid-cols-[minmax(6.5rem,0.9fr)_minmax(0,1.4fr)] gap-4 py-3.5">
                <div className="h-3 w-20 rounded bg-plum/10 animate-shimmer" />
                <div className="h-3.5 w-32 rounded bg-plum/10 animate-shimmer" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
