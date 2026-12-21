import { Link } from 'react-router-dom';
import { BadgeCheck, Star, ArrowRight } from 'lucide-react';
import { formatDistance } from '@/utils/geo';

/**
 * Renders the seller card with avatar, name, verification status, rating, and distance.
 * @param {object} props
 * @param {object} props.seller - The seller user object
 * @param {number} props.distance - The calculated distance in km
 */
export default function SellerInfoCard({ seller, distance }) {
  if (!seller) return null;

  return (
    <Link
      to={`/profile/${seller.id}`}
      className="card p-4 flex items-center gap-4 border border-plum/20 hover:border-plum hover:shadow-hard-sm transition-all text-left rounded-2xl"
    >
      <img
        src={seller.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
        alt={seller.name}
        className="w-12 h-12 rounded-full object-cover shrink-0"
      />
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-1.5">
          <h3 className="text-body-md font-bold text-plum truncate">{seller.name}</h3>
          {seller.verified && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-mint text-plum border border-plum/25 font-mono text-[10px] font-semibold uppercase tracking-[0.05em] shrink-0">
              <BadgeCheck className="w-3 h-3 text-plum shrink-0" strokeWidth={2} />
              Verified
            </span>
          )}
        </div>
        {seller.college && (
          <p className="text-body-xs text-plum/70 truncate">{seller.college}</p>
        )}
        <div className="flex items-center gap-2 text-body-xs text-plum/70 font-mono mt-0.5">
          {typeof seller.rating === 'number' && seller.ratingCount > 0 && (
            <>
              <span className="flex items-center gap-0.5">
                <Star className="w-3 h-3 fill-plum text-plum" strokeWidth={1.75} />
                {seller.rating.toFixed(1)} ({seller.ratingCount})
              </span>
              <span aria-hidden="true">·</span>
            </>
          )}
          <span>{formatDistance(distance)} away</span>
        </div>
      </div>
      <ArrowRight className="w-5 h-5 text-plum/50" />
    </Link>
  );
}
