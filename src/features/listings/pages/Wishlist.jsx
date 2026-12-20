import { Link } from 'react-router-dom';
import { Heart, TrendingDown, CheckCircle, Search } from 'lucide-react';
import { useWishlist } from '@/features/listings/hooks/useWishlist';
import ProductCard from '@/features/listings/components/ProductCard';
import { PageHeader } from '@/components/layout/Breadcrumbs';


export default function Wishlist() {
  const { wishlistListings, wishlist } = useWishlist();

  if (wishlistListings.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 md:px-12 py-6 text-left">
        <PageHeader title="My Wishlist" subtitle="Items you've saved for later" />
        <div className="card p-12 text-center bg-bg border border-ink/20 rounded-2xl shadow-xs">
          <div className="w-16 h-16 rounded-full bg-ink/5 flex items-center justify-center mx-auto mb-4">
            <Heart className="w-8 h-8 text-ink/50" />
          </div>
          <h2 className="font-display text-body-lg font-bold text-ink mb-1">Your wishlist is empty</h2>
          <p className="text-body-sm text-ink/70 mb-6">
            Tap the heart icon on any listing to save it here
          </p>
          <Link to="/search" className="btn-primary rounded-xl inline-flex items-center gap-2">
            <Search className="w-4 h-4" /> Browse Listings
          </Link>
        </div>
      </div>
    );
  }

  const soldItems = wishlistListings.filter((l) => l.status === 'sold');
  const priceDropItems = wishlistListings.filter(
    (l) => l.originalPrice && l.originalPrice > l.price
  );

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-12 py-6 text-left">
      <PageHeader title="My Wishlist" subtitle={`${wishlist.length} saved ${wishlist.length === 1 ? 'item' : 'items'}`} />

      {(priceDropItems.length > 0 || soldItems.length > 0) && (
        <div className="flex flex-wrap gap-3 mb-6">
          {priceDropItems.length > 0 && (
            <div className="badge bg-mint/40 text-ink border border-ink/40 px-3 py-1.5 rounded-full font-semibold">
              <TrendingDown className="w-4 h-4" />
              {priceDropItems.length} price drop{priceDropItems.length > 1 ? 's' : ''}
            </div>
          )}
          {soldItems.length > 0 && (
            <div className="badge bg-ink/5 text-ink border border-ink/20 px-3 py-1.5 rounded-full font-semibold">
              <CheckCircle className="w-4 h-4" />
              {soldItems.length} sold
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {wishlistListings.map((listing) => (
          <ProductCard key={listing.id} listing={listing} />
        ))}
      </div>
    </div>
  );
}
