import { useState } from 'react';
import ImageSkeleton from '@/components/skeletons/ImageSkeleton';
import { getOptimizedImageUrl } from '@/config/cloudinary';

export default function LazyImage({
  src,
  alt,
  className = '',
  skeletonClassName = '',
  width = 600,
  onClick,
}) {
  const [loaded, setLoaded] = useState(false);
  const optimizedSrc = getOptimizedImageUrl(src, { width });

  return (
    <div className="relative w-full h-full overflow-hidden" onClick={onClick}>
      {/* Show skeleton while image is loading */}
      {!loaded && (
        <div className={`absolute inset-0 z-10 ${skeletonClassName}`}>
          <ImageSkeleton />
        </div>
      )}
      <img
        src={optimizedSrc}
        alt={alt || 'Image'}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={`${className} transition-opacity duration-500 ease-out ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
