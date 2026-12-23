import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useListingFilters } from '@/features/listings/hooks/useListingFilters';
import ListingToolbar from '@/features/listings/components/Toolbar/ListingToolbar';
import FilterDrawer from '@/features/listings/components/Toolbar/FilterDrawer';
import ActiveFilters from '@/features/listings/components/Toolbar/ActiveFilters';
import ProductCard from '@/features/listings/components/ProductCard';
import { CardSkeletonGrid } from '@/components/skeletons/CardSkeleton';
import EmptyIllustration from '@/components/ui/EmptyIllustration';
import PremiumButton from '@/components/ui/PremiumButton';

export default function SearchResults() {
  const {
    filters,
    updateFilters,
    clearFilters,
    toggleCategory,
    toggleCondition,
    filtered,
    loading,
    activeFilterCount,
    canFilterCampus,
    canFilterNearby,
  } = useListingFilters();
  const location = useLocation();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(Boolean(location.state?.openFilters));

  useEffect(() => {
    if (location.state?.openFilters) {
      setDrawerOpen(true);
      navigate(`${location.pathname}${location.search}`, { replace: true, state: {} });
    }
  }, [location.state?.openFilters, location.pathname, location.search, navigate]);

  return (
    <div className="bg-cream min-h-screen">
      <ListingToolbar
        filters={filters}
        activeFilterCount={activeFilterCount}
        onTypeChange={(type) => updateFilters({ type, rentPeriod: type === 'rent' ? filters.rentPeriod : '' })}
        onToggleCategory={toggleCategory}
        onSortChange={(sort) => updateFilters({ sort })}
        onOpenDrawer={() => setDrawerOpen(true)}
      />

      <div className="page-container py-6 sm:py-8 text-left">
        <div className="flex items-baseline justify-between gap-4 mb-2">
          <h1
            className="font-display font-semibold text-plum"
            style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', letterSpacing: '-0.03em' }}
          >
            {filters.type === 'rent'
              ? 'For rent'
              : filters.categories.length === 1
              ? filters.categories[0]
              : filters.q
              ? `Results for "${filters.q}"`
              : 'All listings'}
          </h1>
          <span className="font-mono text-xs text-plum/70 tabular-nums shrink-0">
            {filtered.length} {filtered.length === 1 ? 'listing' : 'listings'}
          </span>
        </div>

        <ActiveFilters
          filters={filters}
          updateFilters={updateFilters}
          toggleCategory={toggleCategory}
          toggleCondition={toggleCondition}
          clearFilters={clearFilters}
        />

        <div className="mt-4">
          {loading ? (
            <CardSkeletonGrid count={8} />
          ) : filtered.length === 0 ? (
            <div className="card p-12 text-center">
              <EmptyIllustration type="listings" className="w-28 h-24 mb-4" />
              <h2 className="font-display text-2xl font-semibold text-plum mb-1">
                Nothing matches
              </h2>
              <p className="text-body-sm text-plum/70 mb-6">
                Try broadening your price, distance, or category selection.
              </p>
              <PremiumButton variant="secondary" size="sm" onClick={clearFilters} showArrow={false}>
                Nothing matches — clear filters
              </PremiumButton>
            </div>
          ) : (
            <div className="product-grid">
              {filtered.map((listing) => (
                <ProductCard key={listing.id} listing={listing} />
              ))}
            </div>
          )}
        </div>
      </div>

      <FilterDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        filters={filters}
        updateFilters={updateFilters}
        toggleCategory={toggleCategory}
        toggleCondition={toggleCondition}
        clearFilters={clearFilters}
        resultCount={filtered.length}
        canFilterCampus={canFilterCampus}
        canFilterNearby={canFilterNearby}
      />
    </div>
  );
}
