export default function ImageSkeleton({ className = 'w-full h-full' }) {
  return (
    <div className={`animate-shimmer bg-gray-200 rounded-2xl ${className}`} />
  );
}
