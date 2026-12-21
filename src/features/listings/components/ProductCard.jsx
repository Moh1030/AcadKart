import { Link } from 'react-router-dom';
import { Heart, MapPin, BadgeCheck } from 'lucide-react';
import { useWishlist } from '@/features/listings/hooks/useWishlist';
import { formatListingPrice, formatPrice, formatTimeAgo } from '@/utils/format';
import { haversineKm, formatDistance } from '@/utils/geo';
import { useGeolocation } from '@/hooks/useGeolocation';
import ListingImage from '@/components/ui/ListingImage';
import ClickSpark from '@/components/reactbits/ClickSpark/ClickSpark';

/**
 * Minimal flat listing card: mint/25 surface, 1px plum/25 border, 2px hover lift.
 * Supports both 'sale' and 'rent' listing types with SOLD / Rented out stamps.
 */
export default function ProductCard({ listing }) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { location } = useGeolocation();
  const wished = isInWishlist(listing.id);
  const distance = haversineKm(location, listing.location);
  const isSold = listing.status === 'sold';
  const isRent = listing.listingType === 'rent';

  const imageUrl =
    Array.isArray(listing.images) && listing.images.length > 0
      ? listing.images[0]
      : typeof listing.images === 'string'
      ? listing.images
      : '';

  return (
    <Link
      to={`/listing/${listing.id}`}
      className="card card-hover flex flex-col h-full text-left group"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-mint">
        <ListingImage
          src={imageUrl}
          alt={listing.title}
          category={listing.category}
          title={listing.title}
          imgClassName={`transition-transform duration-300 group-hover:scale-[1.03] ${
            isSold ? 'opacity-45' : ''
          }`}
        />

        {/* Wishlist toggle with ClickSpark */}
        <div className="absolute top-2.5 right-2.5 z-20">
          <ClickSpark sparkColor="rgb(var(--plum))">
            <button
              type="button"
              aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
              onClick={(e) => {
                e.preventDefault();
                toggleWishlist(listing.id);
              }}
              className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
                wished
                  ? 'bg-plum text-cream border-plum'
                  : 'bg-cream text-plum border-plum/25 hover:bg-mint'
              }`}
            >
              <Heart className={`w-4 h-4 ${wished ? 'fill-cream' : ''}`} strokeWidth={1.75} />
            </button>
          </ClickSpark>
        </div>

        {/* For rent tag ONLY on rent listings */}
        {isRent && !isSold && (
          <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-plum text-cream font-mono text-[10px] font-medium uppercase tracking-wider z-10">
            For rent
          </span>
        )}

        {/* SOLD / Rented out stamp */}
        {isSold && (
          <div className="absolute inset-0 bg-plum/20 flex items-center justify-center z-10">
            <span className="stamp-sold">{isRent ? 'Rented out' : 'SOLD'}</span>
          </div>
        )}
      </div>

      <div className="p-3.5 flex flex-col flex-1 gap-1.5">
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="price-tag text-[15px]">{formatListingPrice(listing)}</span>
          {!isRent && listing.originalPrice && listing.originalPrice > listing.price && (
            <span className="font-mono text-xs text-plum/55 line-through">
              {formatPrice(listing.originalPrice)}
            </span>
          )}
        </div>

        <h3 className="font-sans text-[14px] text-plum font-medium leading-snug line-clamp-2 min-h-[38px]">
          {listing.title}
        </h3>

        <div className="flex items-center gap-2 font-mono text-[11px] text-plum/70 mt-auto pt-2 border-t border-plum/15">
          {listing.sellerVerified && (
            <span
              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-mint text-plum border border-plum/20 shrink-0"
              title="Verified student"
              aria-label="Verified student"
            >
              <BadgeCheck className="w-3 h-3 text-plum" strokeWidth={2} />
            </span>
          )}
          <span className="flex items-center gap-1 truncate">
            <MapPin className="w-3 h-3 shrink-0" strokeWidth={1.75} />
            <span className="truncate">{formatDistance(distance)}</span>
          </span>
          <span className="ml-auto shrink-0">{formatTimeAgo(listing.createdAt)}</span>
        </div>
      </div>
    </Link>
  );
}
