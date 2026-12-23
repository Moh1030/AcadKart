import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { useListings } from '@/features/listings/hooks/useListings';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useListingFilters } from '@/features/listings/hooks/useListingFilters';
import { getNearbyCollegesList } from '@/utils/colleges';
import HomeHero from '@/features/listings/components/Home/HomeHero';
import BuySellRentExplainer from '@/features/listings/components/Home/BuySellRentExplainer';
import ListingToolbar from '@/features/listings/components/Toolbar/ListingToolbar';
import TrustBanner from '@/features/listings/components/Home/TrustBanner';
import TestimonialsSection from '@/features/testimonials/components/TestimonialsSection';
import ClosingCTA from '@/features/listings/components/Home/ClosingCTA';
import ProductCard from '@/features/listings/components/ProductCard';
import { CardSkeletonGrid } from '@/components/skeletons/CardSkeleton';
import EmptyIllustration from '@/components/ui/EmptyIllustration';
import PremiumButton from '@/components/ui/PremiumButton';

const EMPTY_FILTERS = { type: 'all', categories: [], sort: 'newest' };

export default function Home() {
  const { listings, loading } = useListings();
  const { user } = useAuth();
  const { filters, updateFilters, userAreaKey } = useListingFilters();
  const navigate = useNavigate();

  const activeListings = useMemo(
    () =>
      listings
        .filter((l) => !l.status || l.status === 'active')
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)),
    [listings]
  );

  const areaListings = useMemo(() => {
    if (!userAreaKey) return activeListings;
    return activeListings.filter((l) => l.areaKey === userAreaKey);
  }, [activeListings, userAreaKey]);

  const nearbyColleges = useMemo(
    () => getNearbyCollegesList(activeListings, userAreaKey, 8),
    [activeListings, userAreaKey]
  );

  const displayedListings = useMemo(() => {
    if (filters.scope === 'college' && user?.college) {
      return activeListings.filter((l) => l.sellerCollege === user.college);
    }
    if (filters.scope === 'nearby' && userAreaKey) {
      return filters.college
        ? areaListings.filter((l) => l.sellerCollege === filters.college)
        : areaListings;
    }
    return activeListings;
  }, [userAreaKey, activeListings, areaListings, filters.scope, filters.college, user?.college]);

  const rentListingsCount = useMemo(
    () => activeListings.filter((l) => l.listingType === 'rent').length,
    [activeListings]
  );

  const latest = displayedListings.slice(0, 8);

  const handleSetCollegeClick = () => {
    if (user && !user.profileIncomplete) {
      window.dispatchEvent(new CustomEvent('ak-open-area-prompt'));
    } else {
      window.dispatchEvent(new CustomEvent('ak-open-location-picker'));
    }
  };

  return (
    <div className="bg-cream min-h-screen">
      {/* 1. Hero */}
      <HomeHero
        activeListingsCount={activeListings.length}
        rentListingsCount={rentListingsCount}
        listings={activeListings}
        userAreaKey={userAreaKey}
        loading={loading}
      />

      {/* College chips directly below the hero */}
      <div className="bg-cream border-t border-plum/15 py-3">
        <div className="page-container">
          {userAreaKey ? (
            <div
              role="group"
              aria-label="Filter by college"
              className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
            >
              <button
                type="button"
                aria-pressed={filters.scope === 'all' && !filters.college}
                onClick={() => updateFilters({ scope: 'all', college: '' })}
                className={`chip shrink-0 cursor-pointer ${
                  filters.scope === 'all' && !filters.college ? 'chip-active' : 'chip-default'
                }`}
              >
                All listings
              </button>
              <button
                type="button"
                aria-pressed={filters.scope === 'nearby' && !filters.college}
                onClick={() => updateFilters({ scope: 'nearby', college: '' })}
                className={`chip shrink-0 cursor-pointer ${
                  filters.scope === 'nearby' && !filters.college ? 'chip-active' : 'chip-default'
                }`}
              >
                All nearby
              </button>
              {user?.college && (
                <button
                  type="button"
                  aria-pressed={filters.scope === 'college'}
                  onClick={() => updateFilters({ scope: 'college', college: '' })}
                  className={`chip shrink-0 cursor-pointer ${
                    filters.scope === 'college' ? 'chip-active' : 'chip-default'
                  }`}
                >
                  My college only
                </button>
              )}
              {nearbyColleges.map((col) => {
                const active = filters.scope === 'nearby' && filters.college === col.rawName;
                return (
                  <button
                    key={col.rawName}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateFilters({ scope: 'nearby', college: col.rawName })}
                    className={`chip shrink-0 cursor-pointer ${active ? 'chip-active' : 'chip-default'}`}
                  >
                    <span>{col.label}</span>
                    <span className="font-mono text-[11px] opacity-80 tabular-nums">{col.count}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center text-left">
              <button
                type="button"
                onClick={handleSetCollegeClick}
                className="inline-flex items-center gap-1.5 font-sans text-xs font-medium text-plum/80 hover:text-plum hover:underline underline-offset-4 transition-colors cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-plum shrink-0" strokeWidth={1.75} />
                <span>Set your college to see students near you</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 2. Buy, sell or rent explainer */}
      <BuySellRentExplainer />

      {/* 3. Latest listings with toolbar navigating to /search */}
      <section id="recent-listings" className="bg-cream border-t border-plum/15 section-pad">
        <div className="page-container flex items-end justify-between gap-4 mb-6 text-left">
          <div>
            <p className="eyebrow mb-2">Fresh listings</p>
            <h2
              className="font-display font-semibold text-plum"
              style={{
                fontSize: 'clamp(1.75rem, 3.2vw, 3rem)',
                lineHeight: 1.1,
                letterSpacing: '-0.03em',
              }}
            >
              Latest listings
            </h2>
          </div>
          <Link to="/search" className="btn-link shrink-0">
            View all
            <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
          </Link>
        </div>

        <div className="mb-8 border-t border-plum/15">
          <ListingToolbar
            sticky={false}
            filters={EMPTY_FILTERS}
            activeFilterCount={0}
            onTypeChange={(type) =>
              navigate(type === 'all' ? '/search' : `/search?type=${type}`)
            }
            onToggleCategory={(cat) =>
              navigate(`/search?category=${encodeURIComponent(cat)}`)
            }
            onSortChange={(sort) =>
              navigate(sort === 'relevance' ? '/search' : `/search?sort=${sort}`)
            }
            onOpenDrawer={() => navigate('/search')}
          />
        </div>

        <div className="page-container">
          {loading ? (
            <CardSkeletonGrid count={8} />
          ) : latest.length === 0 ? (
            <div className="card p-12 text-center">
              <EmptyIllustration type="listings" className="w-28 h-24 mb-4" />
              <h3 className="font-display text-2xl font-semibold text-plum mb-1">
                No listings yet
              </h3>
              <p className="text-body-sm text-plum/80 mb-6">
                Be the first student to list something at a college near you.
              </p>
              <PremiumButton to="/sell" size="sm">
                Sell or rent out
              </PremiumButton>
            </div>
          ) : (
            <div className="product-grid">
              {latest.map((listing) => (
                <ProductCard key={listing.id} listing={listing} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Testimonials */}
      <TestimonialsSection />

      {/* 5. Trust */}
      <TrustBanner />

      {/* 6. Closing band */}
      <ClosingCTA />
    </div>
  );
}
