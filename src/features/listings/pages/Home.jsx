import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, ArrowRight, School, Globe, Clock } from 'lucide-react';
import { useListings } from '@/features/listings/hooks/useListings';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { subscribeToCampusListings } from '@/features/listings/services/listings.service';
import { getRecentlyViewed } from '@/utils/recentlyViewed';
import ProductCard from '@/features/listings/components/ProductCard';
import AnimatedSection from '@/components/ui/AnimatedSection';
import { CardSkeletonGrid } from '@/components/skeletons/CardSkeleton';
import EmptyIllustration from '@/components/ui/EmptyIllustration';
import HomeHero from '@/features/listings/components/Home/HomeHero';
import CategoryChips from '@/features/listings/components/Home/CategoryChips';
import TrustBanner from '@/features/listings/components/Home/TrustBanner';

export default function Home() {
  const { listings, loading, getListing, ensureListing } = useListings();
  const { user } = useAuth();
  const navigate = useNavigate();

  const canFilterCampus = Boolean(user?.college);
  const [scope, setScope] = useState(canFilterCampus ? 'campus' : 'all');
  const [campusListings, setCampusListings] = useState([]);
  const [campusLoading, setCampusLoading] = useState(false);
  const [campusIndexFailed, setCampusIndexFailed] = useState(false);

  useEffect(() => {
    if (canFilterCampus) setScope('campus');
  }, [canFilterCampus]);

  useEffect(() => {
    if (scope !== 'campus' || !user?.college) return undefined;
    setCampusLoading(true);
    setCampusIndexFailed(false);
    const unsub = subscribeToCampusListings(
      user.college,
      (data) => {
        setCampusListings(data);
        setCampusLoading(false);
      },
      () => {
        setCampusIndexFailed(true);
        setCampusLoading(false);
      }
    );
    return () => unsub();
  }, [scope, user?.college]);

  // Recently viewed IDs from localStorage
  const recentIds = useMemo(() => getRecentlyViewed(user?.id), [user?.id]);

  useEffect(() => {
    recentIds.forEach((id) => {
      if (!getListing(id)) ensureListing(id);
    });
  }, [recentIds, getListing, ensureListing]);

  const recentlyViewed = useMemo(
    () => recentIds.map((id) => getListing(id)).filter(Boolean).slice(0, 4),
    [recentIds, getListing]
  );

  const sourceListings =
    scope === 'campus' && canFilterCampus && !campusIndexFailed
      ? campusListings
      : listings;

  const isLoading = scope === 'campus' && canFilterCampus && !campusIndexFailed ? campusLoading : loading;

  const activeListings = sourceListings.filter((l) => !l.status || l.status === 'active');
  const recentListings = [...activeListings]
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    .slice(0, 8);
  const featuredListings = activeListings.filter((l) => l.featured).slice(0, 4);
  const trendingListings = [...activeListings]
    .sort((a, b) => (b.views || 0) - (a.views || 0))
    .slice(0, 4);

  return (
    <div className="bg-cream min-h-screen">
      {/* Hero Section */}
      <HomeHero
        user={user}
        activeListingsCount={listings.filter((l) => !l.status || l.status === 'active').length}
        newestListings={listings
          .filter((l) => !l.status || l.status === 'active')
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
          .slice(0, 4)}
      />

      {/* Horizontal Category Marquee */}
      <CategoryChips />

      {/* Recently Viewed (hidden when empty) */}
      {recentlyViewed.length > 0 && (
        <AnimatedSection className="max-w-7xl mx-auto px-4 md:px-6 pt-10 pb-2">
          <div className="flex items-center gap-2.5 mb-6 border-b-[1.5px] border-dashed border-plum/30 pb-3">
            <Clock className="w-4 h-4 text-plum shrink-0" strokeWidth={1.75} />
            <h2 className="font-display text-xl md:text-2xl font-extrabold text-plum">
              Recently Viewed
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
            {recentlyViewed.map((listing) => (
              <ProductCard key={`rv-${listing.id}`} listing={listing} />
            ))}
          </div>
        </AnimatedSection>
      )}

      {/* Recently Listed */}
      <AnimatedSection id="recent-listings" className="max-w-7xl mx-auto px-4 md:px-6 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 border-b-[1.5px] border-dashed border-plum/30 pb-4">
          <div className="text-left">
            <h2 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight text-plum">
              Fresh on the Board
            </h2>
            <p className="text-body-sm text-plum/70 mt-1">
              {scope === 'campus' && canFilterCampus
                ? `Pinned by students at ${user.college}`
                : 'Recently pinned items from students across India'}
            </p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {canFilterCampus && (
              <div
                role="tablist"
                aria-label="Listing scope"
                className="inline-flex items-center p-1 rounded-full bg-cream border-[1.5px] border-plum"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={scope === 'campus'}
                  onClick={() => setScope('campus')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full font-mono text-[11px] font-medium transition-colors ${
                    scope === 'campus' ? 'bg-plum text-cream' : 'text-plum hover:bg-mint/30'
                  }`}
                >
                  <School className="w-3.5 h-3.5" strokeWidth={1.75} />
                  My Campus
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={scope === 'all'}
                  onClick={() => setScope('all')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full font-mono text-[11px] font-medium transition-colors ${
                    scope === 'all' ? 'bg-plum text-cream' : 'text-plum hover:bg-mint/30'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" strokeWidth={1.75} />
                  All India
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => navigate('/search')}
              className="font-mono text-xs uppercase tracking-wider font-medium text-plum hover:underline underline-offset-4 transition-colors flex items-center gap-1.5 shrink-0"
            >
              View All <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {isLoading ? (
          <CardSkeletonGrid count={8} />
        ) : recentListings.length === 0 ? (
          <div className="card p-12 text-center">
            <EmptyIllustration type="listings" className="w-32 h-24 mb-4" />
            <h3 className="font-display text-xl font-bold text-plum mb-1">
              {scope === 'campus' ? 'No listings from your campus yet' : 'No active listings yet'}
            </h3>
            <p className="text-body-sm text-plum/70 mb-5">
              {scope === 'campus'
                ? 'Switch to All India or be the first to pin something on your campus.'
                : 'Pin the first item for students to discover.'}
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              {scope === 'campus' && (
                <button
                  type="button"
                  onClick={() => setScope('all')}
                  className="btn-secondary rounded-full"
                >
                  Browse All India
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('/sell')}
                className="btn-primary rounded-full"
              >
                Post an Ad
              </button>
            </div>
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
          <div className="flex items-center gap-3 mb-8 border-b-[1.5px] border-dashed border-plum/30 pb-4">
            <div className="w-9 h-9 rounded-[10px] bg-mint text-plum border-[1.5px] border-plum flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div className="text-left">
              <h2 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight text-plum">
                Featured Listings
              </h2>
              <p className="text-body-sm text-plum/70 mt-0.5">Handpicked items for campus life</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
            {featuredListings.map((listing) => (
              <ProductCard key={listing.id} listing={listing} />
            ))}
          </div>
        </AnimatedSection>
      )}

      {/* Trending */}
      {trendingListings.length > 0 && (
        <AnimatedSection className="max-w-7xl mx-auto px-4 md:px-6 py-10 pb-16">
          <div className="flex items-end justify-between gap-4 mb-8 border-b-[1.5px] border-dashed border-plum/30 pb-4">
            <div className="text-left">
              <h2 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight text-plum">
                Most Viewed
              </h2>
              <p className="text-body-sm text-plum/70 mt-1">Listings getting attention right now</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/search?sort=views')}
              className="font-mono text-xs uppercase tracking-wider font-medium text-plum hover:underline underline-offset-4 transition-colors flex items-center gap-1.5 shrink-0"
            >
              View All <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
            {trendingListings.map((listing) => (
              <ProductCard key={listing.id} listing={listing} />
            ))}
          </div>
        </AnimatedSection>
      )}

      {/* Trust Banner */}
      <TrustBanner />
    </div>
  );
}
