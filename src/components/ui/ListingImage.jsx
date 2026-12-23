import { useEffect, useState } from 'react';
import {
  BookOpen,
  Laptop,
  Armchair,
  Bike,
  Shirt,
  FlaskConical,
  Music,
  Dumbbell,
  Package,
} from 'lucide-react';
import { getOptimizedImageUrl } from '@/config/cloudinary';

const ICON_FOR_CATEGORY = {
  Textbooks: BookOpen,
  Electronics: Laptop,
  Furniture: Armchair,
  Cycles: Bike,
  Bicycles: Bike,
  Clothing: Shirt,
  'Lab Gear': FlaskConical,
  Music: Music,
  Sports: Dumbbell,
};

/**
 * ListingImage — always renders on a solid mint backing with object-cover.
 * Never uses mix-blend-mode, never renders black on error or missing URL.
 */
export default function ListingImage({
  src,
  alt = '',
  category = '',
  title = '',
  eager = false,
  width = 320,
  height = 320,
  className = '',
  imgClassName = '',
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const validSrc = typeof src === 'string' && /^https?:\/\//.test(src) && !failed;
  const optimizedSrc = validSrc ? getOptimizedImageUrl(src, { width }) : '';
  const Icon = ICON_FOR_CATEGORY[category] || Package;

  return (
    <div className={`relative w-full h-full bg-mint overflow-hidden ${className}`}>
      {validSrc ? (
        <img
          src={optimizedSrc}
          alt={alt}
          width={width}
          height={height}
          loading={eager ? 'eager' : 'lazy'}
          decoding={eager ? 'sync' : 'async'}
          fetchPriority={eager ? 'high' : undefined}
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover block ${imgClassName}`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-4 text-center bg-mint text-plum">
          <Icon className="w-7 h-7 opacity-80 shrink-0" strokeWidth={1.6} />
          {title && (
            <span className="font-mono text-[11px] font-medium leading-snug text-plum line-clamp-2 max-w-[18ch]">
              {title}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
