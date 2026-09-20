export default function TableSkeleton({ rows = 4, cols = 4 }) {
  return (
    <div className="card bg-white p-6 space-y-4">
      {/* Table Header Shimmer */}
      <div className="flex gap-4 border-b border-gray-100 pb-3">
        {Array.from({ length: cols }).map((_, i) => (
          <div key={i} className="h-5 flex-1 rounded bg-gray-200 animate-shimmer" />
        ))}
      </div>
      {/* Table Rows Shimmer */}
      <div className="space-y-4 pt-1">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="flex gap-4 items-center">
            {Array.from({ length: cols }).map((_, c) => {
              const widthClass = c === 0 ? 'w-3/4' : 'w-1/2';
              return (
                <div key={c} className={`h-4 ${widthClass} flex-1 rounded bg-gray-200 animate-shimmer`} />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
