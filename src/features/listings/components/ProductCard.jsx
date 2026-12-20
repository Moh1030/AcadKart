import { Link } from 'react-router-dom';
import { Heart, MapPin, BadgeCheck, Tag } from 'lucide-react';
import { useWishlist } from '@/features/listings/hooks/useWishlist';
import { formatPrice, formatTimeAgo } from '@/utils/format';
import { haversineKm, formatDistance } from '@/utils/geo';
import { useGeolocation } from '@/hooks/useGeolocation';
import LazyImage from '@/components/ui/LazyImage';
import ClickSpark from '@/components/reactbits/ClickSpark/ClickSpark';

/** Deterministic small tilt (-1deg to +1deg) from listing id for notice-board feel */
function getCardTilt(id) {
  const str = String(id || '');
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return ((Math.abs(hash) % 21) - 10) / 10; // -1.0 to +1.0
}

export default function ProductCard({ listing }) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { location } = useGeolocation();
  const wished = isInWishlist(listing.id);
  const distance = haversineKm(location, listing.location);
  const isSold = listing.status === 'sold';
  const tilt = getCardTilt(listing.id);

  const imageUrl =
    Array.isArray(listing.images) && listing.images.length > 0
      ? listing.images[0]
      : typeof listing.images === 'string' && listing.images.startsWith('http')
      ? listing.images
      : '';

  return (
    <div
      className="relative h-full pt-2 group"
      style={{ transform: `rotate(${tilt}deg)` }}
    >
      {/* Top-center plum pin dot */}
      <span
        aria-hidden="true"
        className="absolute top-0 left-1/2 -translate-x-1/2 z-30 w-3 h-3 rounded-full bg-plum border-[1.5px] border-cream shadow-hard-sm"
      />

      <Link
        to={`/listing/${listing.id}`}
        className="card card-hover ticket-notch flex flex-col h-full text-left"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-mint/40">
          {imageUrl ? (
            <LazyImage
              src={imageUrl}
              alt={listing.title}
              className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                isSold ? 'opacity-45' : ''
              }`}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-mint/50 font-mono text-xs uppercase tracking-widest text-plum/70">
              No Photo
            </div>
          )}

          {/* Wishlist button with ClickSpark (plum sparks) */}
          <div className="absolute top-2.5 left-2.5 z-20">
            <ClickSpark sparkColor="rgb(var(--plum))">
              <button
                type="button"
                aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
                onClick={(e) => {
                  e.preventDefault();
                  toggleWishlist(listing.id);
                }}
                className={`w-9 h-9 rounded-full border-[1.5px] border-plum flex items-center justify-center transition-colors ${
                  wished ? 'bg-plum text-cream' : 'bg-mint text-plum hover:bg-plum hover:text-cream'
                }`}
              >
                <Heart
                  className={`w-4 h-4 ${wished ? 'fill-cream' : ''}`}
                  strokeWidth={1.75}
                />
              </button>
            </ClickSpark>
          </div>

          {/* Rotated mint SOLD rubber stamp */}
          {isSold && (
            <div className="absolute inset-0 bg-plum/25 flex items-center justify-center z-10">
              <span className="stamp-sold">SOLD</span>
            </div>
          )}

          {listing.featured && !isSold && (
            <div className="absolute bottom-2.5 right-2.5 bg-mint text-plum border-[1.5px] border-plum font-mono text-[10px] font-medium uppercase tracking-wider px-2.5 py-0.5 rounded-full z-10">
              Featured
            </div>
          )}

          {listing.originalPrice && listing.originalPrice > listing.price && !isSold && (
            <div className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 bg-plum text-cream border-[1.5px] border-plum font-mono text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded-full z-10">
              <Tag className="w-3 h-3" strokeWidth={1.75} />
              Price Drop
            </div>
          )}
        </div>

        {/* Dashed plum/40 perforation divider */}
        <div className="perforation" />

        <div className="p-3.5 flex flex-col flex-1 gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="price-tag">{formatPrice(listing.price)}</span>
            {listing.originalPrice && listing.originalPrice > listing.price && (
              <span className="font-mono text-xs text-plum/55 line-through">
                {formatPrice(listing.originalPrice)}
              </span>
            )}
          </div>

          <h3 className="font-sans text-[15px] text-plum font-bold leading-snug line-clamp-2 min-h-[40px] group-hover:underline underline-offset-2">
            {listing.title}
          </h3>

          <div className="flex items-center gap-2 font-mono text-[11px] text-plum/75">
            <span className="px-2.5 py-0.5 rounded-full bg-mint border border-plum/50 text-plum font-medium truncate max-w-[100px]">
              {listing.condition}
            </span>
            <span className="flex items-center gap-0.5 truncate">
              <MapPin className="w-3 h-3 text-plum/70 shrink-0" strokeWidth={1.75} />
              <span className="truncate">{formatDistance(distance)}</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 pt-2 mt-auto border-t border-dashed border-plum/35">
            {listing.sellerVerified && (
              <span className="inline-flex items-center justify-center w-4.5 h-4.5 rounded-full bg-mint text-plum border border-plum shrink-0" title="Verified student">
                <BadgeCheck className="w-3 h-3" strokeWidth={2} />
              </span>
            )}
            <span className="text-body-xs font-semibold text-plum/85 truncate max-w-[105px]">
              {listing.sellerName}
            </span>
            <span className="font-mono text-[10px] text-plum/60 ml-auto">
              {formatTimeAgo(listing.createdAt)}
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
}
