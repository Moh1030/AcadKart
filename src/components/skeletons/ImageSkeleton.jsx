export default function ImageSkeleton({ className = 'w-full h-full' }) {
  return <div className={`animate-shimmer rounded-[10px] ${className}`} />;
}
