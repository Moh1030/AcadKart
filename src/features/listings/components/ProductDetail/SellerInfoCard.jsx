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
        <div className="flex items-center gap-1.5">
          <h3 className="text-body-md font-bold text-plum truncate">{seller.name}</h3>
          {seller.verified && <BadgeCheck className="w-4.5 h-4.5 text-plum shrink-0" />}
        </div>
        <div className="flex items-center gap-2 text-body-sm text-plum/70">
          <span className="flex items-center gap-0.5">
            <Star className="w-3.5 h-3.5 fill-plum text-plum" />
            {seller.rating} ({seller.ratingCount})
          </span>
          <span>•</span>
          <span>{formatDistance(distance)}</span>
        </div>
      </div>
      <ArrowRight className="w-5 h-5 text-plum/50" />
    </Link>
  );
}
