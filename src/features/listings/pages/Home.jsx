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
    <div className="bg-background min-h-screen">
      {/* Hero Section */}
      <HomeHero user={user} activeListingsCount={activeListings.length} />

      {/* Category Chips Carousel */}
      <CategoryChips />

      {/* Recently Listed */}
      <AnimatedSection id="recent-listings" className="max-w-7xl mx-auto px-4 md:px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-900">Recently Listed Near You</h2>
            <p className="text-body-sm text-slate-500 mt-1">Fresh items posted by students in your area</p>
          </div>
          <button
            onClick={() => navigate('/search')}
            className="text-body-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors flex items-center gap-1.5 group"
          >
            View All <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
        {loading ? (
          <CardSkeletonGrid count={8} />
        ) : recentListings.length === 0 ? (
          <div className="card p-12 text-center bg-white border border-slate-200/80 rounded-2xl">
            <h3 className="text-body-lg font-semibold text-slate-600">No active listings yet</h3>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {recentListings.map((listing) => (
              <ProductCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </AnimatedSection>

      {/* Featured Listings */}
      {featuredListings.length > 0 && (
        <AnimatedSection className="max-w-7xl mx-auto px-4 md:px-6 py-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-900">Featured Listings</h2>
              <p className="text-body-sm text-slate-500 mt-0.5">Top-rated items handpicked for campus life</p>
            </div>
          </div>
          {loading ? (
            <CardSkeletonGrid count={4} />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {featuredListings.map((listing) => (
                <ProductCard key={listing.id} listing={listing} />
              ))}
            </div>
          )}
        </AnimatedSection>
      )}

      {/* Trending */}
      <AnimatedSection className="max-w-7xl mx-auto px-4 md:px-6 py-10 pb-20">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-900">Trending on Acadkart</h2>
            <p className="text-body-sm text-slate-500 mt-1">Most viewed items on campus this week</p>
          </div>
          <button
            onClick={() => navigate('/search?sort=views')}
            className="text-body-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors flex items-center gap-1.5 group"
          >
            View All <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
        {loading ? (
          <CardSkeletonGrid count={4} />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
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
