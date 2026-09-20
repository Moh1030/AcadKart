export default function TextSkeleton({ className = 'h-4 w-full' }) {
  return (
    <div className={`animate-shimmer bg-gray-200 rounded-lg ${className}`} />
  );
}

export function ParagraphSkeleton({ lines = 3 }) {
  return (
    <div className="space-y-2.5">
      {Array.from({ length: lines }).map((_, i) => {
        // Vary the width of paragraph lines for realism
        const widthClass = i === lines - 1 ? 'w-2/3' : i === 0 ? 'w-full' : 'w-5/6';
        return <TextSkeleton key={i} className={`h-4 ${widthClass}`} />;
      })}
    </div>
  );
}

export function HeadingSkeleton({ className = 'h-8 w-2/3' }) {
  return (
    <TextSkeleton className={`rounded-xl ${className}`} />
  );
}
