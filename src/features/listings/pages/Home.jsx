import { useNavigate } from 'react-router-dom';
import { TrendingUp, ArrowRight } from 'lucide-react';
import { useListings } from '@/features/listings/hooks/useListings';
import { useAuth } from '@/features/auth/hooks/useAuth';
import ProductCard from '@/features/listings/components/ProductCard';
import AnimatedSection from '@/components/ui/AnimatedSection';
import { CardSkeletonGrid } from '@/components/skeletons/CardSkeleton';
import HomeHero from '@/features/listings/components/Home/HomeHero';
import CategoryChips from '@/features/listings/components/Home/CategoryChips';
import TrustBanner from '@/features/listings/components/Home/TrustBanner';

export default function Home() {
  const { listings, loading } = useListings();
  const { user } = useAuth();
  const navigate = useNavigate();

  const activeListings = listings.filter((l) => !l.status || l.status === 'active');
  const recentListings = [...activeListings]
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    .slice(0, 8);
  const featuredListings = activeListings.filter((l) => l.featured).slice(0, 4);
  const trendingListings = [...activeListings]
    .sort((a, b) => (b.views || 0) - (a.views || 0))
    .slice(0, 4);

  return (
    <div className="bg-bg min-h-screen">
      {/* Hero Section */}
      <HomeHero
        user={user}
        activeListingsCount={activeListings.length}
        newestListings={recentListings.slice(0, 4)}
      />

      {/* Category Chips Carousel */}
      <CategoryChips />

      {/* Recently Listed */}
      <AnimatedSection id="recent-listings" className="max-w-7xl mx-auto px-4 md:px-6 py-10">
        <div className="flex items-end justify-between gap-4 mb-8 border-b-[1.5px] border-dashed border-ink/30 pb-4">
          <div className="text-left">
            <h2 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight text-ink">
              Fresh on the Board
            </h2>
            <p className="text-body-sm text-ink/70 mt-1">Recently pinned items from students</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/search')}
            className="font-mono text-xs uppercase tracking-wider font-medium text-ink hover:underline underline-offset-4 transition-colors flex items-center gap-1.5 shrink-0"
          >
            View All <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>
        {loading ? (
          <CardSkeletonGrid count={8} />
        ) : recentListings.length === 0 ? (
          <div className="card p-12 text-center">
            <h3 className="font-display text-body-lg font-bold text-ink">No active listings yet</h3>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
            {recentListings.map((listing) => (
              <ProductCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </AnimatedSection>

      {/* Featured Listings */}
      {featuredListings.length > 0 && (
        <AnimatedSection className="max-w-7xl mx-auto px-4 md:px-6 py-10">
          <div className="flex items-center gap-3 mb-8 border-b-[1.5px] border-dashed border-ink/30 pb-4">
            <div className="w-9 h-9 rounded-[10px] bg-mint text-plum border-[1.5px] border-plum flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div className="text-left">
              <h2 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight text-ink">
                Featured Listings
              </h2>
              <p className="text-body-sm text-ink/70 mt-0.5">Handpicked items for campus life</p>
            </div>
          </div>
          {loading ? (
            <CardSkeletonGrid count={4} />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
              {featuredListings.map((listing) => (
                <ProductCard key={listing.id} listing={listing} />
              ))}
            </div>
          )}
        </AnimatedSection>
      )}

      {/* Trending */}
      <AnimatedSection className="max-w-7xl mx-auto px-4 md:px-6 py-10 pb-16">
        <div className="flex items-end justify-between gap-4 mb-8 border-b-[1.5px] border-dashed border-ink/30 pb-4">
          <div className="text-left">
            <h2 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight text-ink">
              Most Viewed
            </h2>
            <p className="text-body-sm text-ink/70 mt-1">Listings getting attention right now</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/search?sort=views')}
            className="font-mono text-xs uppercase tracking-wider font-medium text-ink hover:underline underline-offset-4 transition-colors flex items-center gap-1.5 shrink-0"
          >
            View All <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>
        {loading ? (
          <CardSkeletonGrid count={4} />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
            {trendingListings.map((listing) => (
              <ProductCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </AnimatedSection>

      {/* Trust Banner */}
      <TrustBanner />
    </div>
  );
}
