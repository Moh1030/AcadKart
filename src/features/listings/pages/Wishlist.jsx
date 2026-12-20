import { Link } from 'react-router-dom';
import { TrendingDown, CheckCircle, Search } from 'lucide-react';
import { useWishlist } from '@/features/listings/hooks/useWishlist';
import ProductCard from '@/features/listings/components/ProductCard';
import { PageHeader } from '@/components/layout/Breadcrumbs';
import EmptyIllustration from '@/components/ui/EmptyIllustration';
import { formatPrice } from '@/utils/format';

export default function Wishlist() {
  const { wishlistListings, wishlist, getSavedPrice } = useWishlist();

  if (wishlistListings.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 md:px-12 py-6 text-left">
        <PageHeader title="My Wishlist" subtitle="Items you've saved for later" />
        <div className="card p-12 text-center">
          <EmptyIllustration type="wishlist" className="w-32 h-24 mb-4" />
          <h2 className="font-display text-xl font-bold text-plum mb-1">Your wishlist is empty</h2>
          <p className="text-body-sm text-plum/70 mb-6">
            Tap the heart icon on any listing to track it and watch for price drops.
          </p>
          <Link to="/search" className="btn-primary rounded-full inline-flex items-center gap-2">
            <Search className="w-4 h-4" strokeWidth={1.75} /> Browse Listings
          </Link>
        </div>
      </div>
    );
  }

  const soldItems = wishlistListings.filter((l) => l.status === 'sold');
  const droppedSinceSave = wishlistListings.filter((l) => {
    const saved = getSavedPrice?.(l.id);
    return typeof saved === 'number' && l.price < saved;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-12 py-6 text-left">
      <PageHeader
        title="My Wishlist"
        subtitle={`${wishlist.length} saved ${wishlist.length === 1 ? 'item' : 'items'}`}
      />

      {(droppedSinceSave.length > 0 || soldItems.length > 0) && (
        <div className="flex flex-wrap gap-3 mb-6">
          {droppedSinceSave.length > 0 && (
            <div className="badge bg-plum text-cream border-plum px-3 py-1.5 rounded-full font-mono">
              <TrendingDown className="w-3.5 h-3.5" strokeWidth={1.75} />
              {droppedSinceSave.length} dropped since saved
            </div>
          )}
          {soldItems.length > 0 && (
            <div className="badge bg-plum/10 text-plum border-plum/30 px-3 py-1.5 rounded-full font-mono">
              <CheckCircle className="w-3.5 h-3.5" strokeWidth={1.75} />
              {soldItems.length} sold
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
        {wishlistListings.map((listing) => {
          const savedPrice = getSavedPrice?.(listing.id);
          const drop =
            typeof savedPrice === 'number' && listing.price < savedPrice
              ? savedPrice - listing.price
              : 0;
          return (
            <div key={listing.id} className="space-y-2">
              {drop > 0 && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-plum text-cream border border-plum font-mono text-[10px] font-medium uppercase tracking-wide">
                  <TrendingDown className="w-3 h-3" strokeWidth={1.75} />
                  Dropped {formatPrice(drop)} since you saved
                </div>
              )}
              <ProductCard listing={listing} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
