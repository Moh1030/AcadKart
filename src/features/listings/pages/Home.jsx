import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useListings } from '@/features/listings/hooks/useListings';
import HomeHero from '@/features/listings/components/Home/HomeHero';
import BuySellRentExplainer from '@/features/listings/components/Home/BuySellRentExplainer';
import AisleList from '@/features/listings/components/Home/AisleList';
import ListingToolbar from '@/features/listings/components/Toolbar/ListingToolbar';
import TrustBanner from '@/features/listings/components/Home/TrustBanner';
import ClosingCTA from '@/features/listings/components/Home/ClosingCTA';
import ProductCard from '@/features/listings/components/ProductCard';
import { CardSkeletonGrid } from '@/components/skeletons/CardSkeleton';
import EmptyIllustration from '@/components/ui/EmptyIllustration';
import PremiumButton from '@/components/ui/PremiumButton';

const EMPTY_FILTERS = { type: 'all', categories: [], sort: 'newest' };

export default function Home() {
  const { listings, loading } = useListings();
  const navigate = useNavigate();

  const activeListings = useMemo(
    () =>
      listings
        .filter((l) => !l.status || l.status === 'active')
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)),
    [listings]
  );

  const rentListingsCount = useMemo(
    () => activeListings.filter((l) => l.listingType === 'rent').length,
    [activeListings]
  );

  const latest = activeListings.slice(0, 8);

  return (
    <div className="bg-cream min-h-screen">
      {/* 1. Calm 2-column Hero + 2-row bento */}
      <HomeHero
        activeListingsCount={activeListings.length}
        rentListingsCount={rentListingsCount}
        newestListings={activeListings.slice(0, 2)}
      />

      {/* 2. Buy, sell or rent explainer */}
      <BuySellRentExplainer />

      {/* 3. Browse by aisle (shared AisleList component) */}
      <section className="bg-cream border-t border-plum/15 section-pad">
        <div className="page-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start text-left">
          <div className="lg:col-span-4 lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
            <p className="eyebrow mb-3">browse by aisle</p>
            <h2
              className="font-display font-semibold text-plum mb-4"
              style={{
                fontSize: 'clamp(1.75rem, 3.2vw, 3rem)',
                lineHeight: 1.1,
                letterSpacing: '-0.03em',
              }}
            >
              Find what you need
            </h2>
            <p className="text-[15px] text-plum/75 leading-relaxed mb-6 max-w-[30ch]">
              Browse every campus category with live active counts.
            </p>
            <Link to="/search" className="btn-link">
              See everything
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>
          </div>
          <div className="lg:col-span-8">
            <AisleList listings={activeListings} variant="section" />
          </div>
        </div>
      </section>

      {/* 4. Latest listings with toolbar navigating to /search */}
      <section id="recent-listings" className="bg-cream border-t border-plum/15 pt-16 sm:pt-20 pb-20">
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
              <p className="text-body-sm text-plum/70 mb-6">
                Be the first student to list something for your campus.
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

      {/* 5. Trust (3 SpotlightCard tiles) */}
      <TrustBanner />

      {/* 6. Closing band (solid plum) */}
      <ClosingCTA />
    </div>
  );
}
