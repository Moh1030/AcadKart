export default function TableSkeleton({ rows = 4, cols = 4 }) {
  return (
    <div className="card p-6 space-y-4">
      <div className="flex gap-4 border-b-[1.5px] border-dashed border-plum/30 pb-3">
        {Array.from({ length: cols }).map((_, i) => (
          <div key={i} className="h-5 flex-1 rounded-md animate-shimmer" />
        ))}
      </div>
      <div className="space-y-4 pt-1">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="flex gap-4 items-center">
            {Array.from({ length: cols }).map((_, c) => {
              const widthClass = c === 0 ? 'w-3/4' : 'w-1/2';
              return (
                <div key={c} className={`h-4 ${widthClass} flex-1 rounded-md animate-shimmer`} />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
