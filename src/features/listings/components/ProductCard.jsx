import { Link } from 'react-router-dom';
import { Heart, MapPin, BadgeCheck } from 'lucide-react';
import { useWishlist } from '@/features/listings/hooks/useWishlist';
import { formatPrice, formatTimeAgo } from '@/utils/format';
import { haversineKm, formatDistance } from '@/utils/geo';
import { useGeolocation } from '@/hooks/useGeolocation';
import LazyImage from '@/components/ui/LazyImage';
import { motion } from 'framer-motion';


export default function ProductCard({ listing }) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { location } = useGeolocation();
  const wished = isInWishlist(listing.id);
  const distance = haversineKm(location, listing.location);
  const isSold = listing.status === 'sold';

  const imageUrl = Array.isArray(listing.images) && listing.images.length > 0
    ? listing.images[0]
    : typeof listing.images === 'string' && listing.images.startsWith('http')
    ? listing.images
    : 'https://images.unsplash.com/photo-1584824486509-112e4181ff6b?auto=compress&cs=tinysrgb&w=600';

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="h-full"
    >
      <Link to={`/listing/${listing.id}`} className="card card-hover block group h-full border border-slate-200/80 hover:border-slate-300">
        <div className="relative aspect-square overflow-hidden bg-slate-100/70 border-b border-slate-100">
          <LazyImage
            src={imageUrl}
            alt={listing.title}
            className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
              isSold ? 'grayscale opacity-60' : ''
            }`}
          />
          <button
            onClick={(e) => {
              e.preventDefault();
              toggleWishlist(listing.id);
            }}
            className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center shadow-sm border border-slate-200/60 transition-all hover:scale-110 active:scale-95 z-20"
          >
            <Heart
              className={`w-4 h-4 transition-all ${
                wished ? 'fill-indigo-600 text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'
              }`}
            />
          </button>

          {isSold && (
            <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-[2px] flex items-center justify-center z-10">
              <span className="bg-slate-900/90 text-white text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-full shadow-sm">
                SOLD
              </span>
            </div>
          )}

          {listing.featured && !isSold && (
            <div className="absolute top-2.5 left-2.5 bg-indigo-600 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-sm z-10">
              Featured
            </div>
          )}

          {listing.originalPrice && listing.originalPrice > listing.price && !isSold && (
            <div className="absolute bottom-2.5 left-2.5 bg-amber-500 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-sm z-10">
              Price Drop
            </div>
          )}
        </div>

        <div className="p-3.5 sm:p-4 space-y-2 text-left">
          <div className="flex items-baseline gap-2">
            <span className="text-price-display text-slate-900 font-bold">{formatPrice(listing.price)}</span>
            {listing.originalPrice && listing.originalPrice > listing.price && (
              <span className="text-body-sm text-slate-400 line-through">
                {formatPrice(listing.originalPrice)}
              </span>
            )}
          </div>
          <h3 className="text-body-sm text-slate-800 font-semibold leading-snug line-clamp-2 min-h-[40px] group-hover:text-indigo-600 transition-colors">
            {listing.title}
          </h3>
          <div className="flex items-center gap-2 text-body-xs text-slate-500">
            <span className="px-2 py-0.5 rounded-md bg-slate-100 font-medium text-slate-600">{listing.condition}</span>
            <span className="flex items-center gap-0.5 truncate">
              <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
              <span className="truncate">{formatDistance(distance)}</span>
            </span>
          </div>
          <div className="flex items-center gap-1.5 pt-2.5 border-t border-slate-100">
            {listing.sellerVerified && <BadgeCheck className="w-4 h-4 text-indigo-600 shrink-0" />}
            <span className="text-body-xs font-medium text-slate-600 truncate max-w-[100px]">{listing.sellerName}</span>
            <span className="text-[10px] text-slate-400 ml-auto">{formatTimeAgo(listing.createdAt)}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
