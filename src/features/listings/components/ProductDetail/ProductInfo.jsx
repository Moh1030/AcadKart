import { Heart, Share2, MapPin, Eye, Clock } from 'lucide-react';
import ConditionBadge from '@/features/listings/components/ConditionBadge';
import { formatPrice, formatTimeAgo } from '@/utils/format';
import { formatDistance } from '@/utils/geo';


/**
 * Renders the product title, price, wish/share buttons, condition, description, and key statistics.
 * @param {object} props
 * @param {object} props.listing - Listing object
 * @param {boolean} props.wished - Whether the item is wished by current user
 * @param {function} props.toggleWishlist - Wishlist toggle handler
 * @param {number} props.distance - Distance in km
 */
export default function ProductInfo({ listing, wished, toggleWishlist, distance }) {
  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div>
          <ConditionBadge
            condition={listing.condition}
            className="chip chip-default mb-3 !py-1 bg-gray-100 border-none text-gray-600 text-body-xs font-semibold"
          />
          <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-gray-900 leading-tight">
            {listing.title}
          </h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => toggleWishlist(listing.id)}
            className="p-3 rounded-2xl bg-white border border-gray-200 shadow-sm text-gray-500 hover:text-indigo-600 transition-colors"
          >
            <Heart className={`w-5 h-5 ${wished ? 'fill-indigo-600 text-indigo-600' : ''}`} />
          </button>
          <button className="p-3 rounded-2xl bg-white border border-gray-200 shadow-sm text-gray-500 hover:text-indigo-600 transition-colors">
            <Share2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex items-baseline gap-3">
        <span className="text-3xl font-extrabold text-indigo-600">{formatPrice(listing.price)}</span>
        {listing.originalPrice && listing.originalPrice > listing.price && (
          <span className="text-body-lg text-gray-400 line-through">
            {formatPrice(listing.originalPrice)}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-4 text-body-sm text-gray-500 py-4 border-y border-gray-100">
        <span className="flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-gray-400" />
          {formatDistance(distance)}
        </span>
        <span className="flex items-center gap-1.5">
          <Eye className="w-4 h-4 text-gray-400" />
          {listing.views} views
        </span>
        <span className="flex items-center gap-1.5">
          <Clock className="w-4 h-4 text-gray-400" />
          {formatTimeAgo(listing.createdAt)}
        </span>
      </div>

      <div className="space-y-2">
        <h3 className="text-body-lg font-bold text-gray-900">Description</h3>
        <p className="text-body-md text-gray-600 leading-relaxed whitespace-pre-line">
          {listing.description}
        </p>
      </div>
    </>
  );
}
