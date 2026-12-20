import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, School, Globe, Clock } from 'lucide-react';
import { useListings } from '@/features/listings/hooks/useListings';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { subscribeToCampusListings } from '@/features/listings/services/listings.service';
import { getRecentlyViewed } from '@/utils/recentlyViewed';
import { CATEGORIES } from '@/utils/types';
import ProductCard from '@/features/listings/components/ProductCard';
import { CardSkeletonGrid } from '@/components/skeletons/CardSkeleton';
import EmptyIllustration from '@/components/ui/EmptyIllustration';
import HomeHero from '@/features/listings/components/Home/HomeHero';
import CategoryChips from '@/features/listings/components/Home/CategoryChips';
import HowItWorks from '@/features/listings/components/Home/HowItWorks';
import TrustBanner from '@/features/listings/components/Home/TrustBanner';
import ClosingCTA from '@/features/listings/components/Home/ClosingCTA';

const FlowingMenu = lazy(() =>
  import('@/components/reactbits/FlowingMenu/FlowingMenu')
);
const ScrollReveal = lazy(() =>
  import('@/components/reactbits/ScrollReveal/ScrollReveal')
);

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

  const allActiveListings = useMemo(
    () =>
      listings
        .filter((l) => !l.status || l.status === 'active')
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)),
    [listings]
  );

  const categoryMenuItems = useMemo(
    () =>
      CATEGORIES.map((cat) => {
        const matches = allActiveListings.filter((l) => l.category === cat);
        const thumbnails = matches
          .map((l) => (Array.isArray(l.images) ? l.images[0] : ''))
          .filter(Boolean)
          .slice(0, 3);
        return { label: cat, count: matches.length, thumbnails };
      }),
    [allActiveListings]
  );

  const sourceListings =
    scope === 'campus' && canFilterCampus && !campusIndexFailed
      ? campusListings
      : listings;

  const isLoading =
    scope === 'campus' && canFilterCampus && !campusIndexFailed ? campusLoading : loading;

  const activeListings = sourceListings.filter((l) => !l.status || l.status === 'active');
  const recentListings = [...activeListings]
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    .slice(0, 8);

  return (
    <div className="bg-cream min-h-screen">
      {/* 1. Hero (cream canvas) */}
      <HomeHero
        activeListingsCount={allActiveListings.length}
        newestListings={allActiveListings.slice(0, 4)}
      />

      {/* 2. Marquee band (solid plum) */}
      <CategoryChips />

      {/* Recently Viewed (hidden when empty) */}
      {recentlyViewed.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 md:px-6 pt-12">
          <div className="flex items-center gap-2.5 mb-6 border-b-[1.5px] border-dashed border-plum/35 pb-3 text-left">
            <Clock className="w-4 h-4 text-plum shrink-0" strokeWidth={1.75} />
            <h2 className="font-display text-3xl text-plum leading-none">
              Recently viewed
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
            {recentlyViewed.map((listing) => (
              <ProductCard key={`rv-${listing.id}`} listing={listing} />
            ))}
          </div>
        </section>
      )}

      {/* 3. Categories FlowingMenu (cream canvas) */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-16 sm:py-20 text-left">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="eyebrow mb-2">Browse by aisle</p>
            <h2 className="font-display text-[clamp(2.25rem,5vw,4rem)] leading-[1] tracking-[-0.025em] text-plum">
              Pick a <span className="highlighter">category</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/search')}
            className="btn-link shrink-0"
          >
            All listings
            <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        <Suspense fallback={<div className="min-h-[240px]" />}>
          <FlowingMenu
            items={categoryMenuItems}
            onItemClick={(cat) => navigate(`/search?category=${encodeURIComponent(cat)}`)}
          />
        </Suspense>
      </section>

      {/* 4. Recently listed near you (cream canvas) */}
      <section id="recent-listings" className="max-w-7xl mx-auto px-4 md:px-6 pb-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 border-b-[1.5px] border-dashed border-plum/35 pb-5">
          <div className="text-left">
            <p className="eyebrow mb-2">Fresh pins</p>
            <h2 className="font-display text-[clamp(2.25rem,5vw,4rem)] leading-[1] tracking-[-0.025em] text-plum">
              Recently listed <span className="italic">near you</span>
            </h2>
            <p className="text-[15px] text-plum/75 mt-2">
              {scope === 'campus' && canFilterCampus
                ? `Pinned by students at ${user.college}`
                : 'Pinned by verified students across India'}
            </p>
          </div>
          <div className="flex items-center gap-4 flex-wrap">
            {canFilterCampus && (
              <div
                role="tablist"
                aria-label="Listing scope"
                className="inline-flex items-center p-1 rounded-full bg-mint/30 border-[1.5px] border-plum"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={scope === 'campus'}
                  onClick={() => setScope('campus')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-mono text-[11px] font-medium transition-colors ${
                    scope === 'campus' ? 'bg-plum text-cream' : 'text-plum hover:bg-mint'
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
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-mono text-[11px] font-medium transition-colors ${
                    scope === 'all' ? 'bg-plum text-cream' : 'text-plum hover:bg-mint'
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
              className="btn-link shrink-0"
            >
              View all
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {isLoading ? (
          <CardSkeletonGrid count={8} />
        ) : recentListings.length === 0 ? (
          <div className="card p-12 text-center">
            <EmptyIllustration type="listings" className="w-32 h-24 mb-4" />
            <h3 className="font-display text-3xl text-plum mb-1">
              {scope === 'campus' ? 'No listings from your campus yet' : 'No active listings yet'}
            </h3>
            <p className="text-[15px] text-plum/75 mb-6">
              {scope === 'campus'
                ? 'Switch to All India or pin the first item on your campus.'
                : 'Pin the first item for students to discover.'}
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              {scope === 'campus' && (
                <button
                  type="button"
                  onClick={() => setScope('all')}
                  className="btn-secondary btn-sm"
                >
                  Browse All India
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('/sell')}
                className="btn-primary btn-sm"
              >
                Post an Ad
              </button>
            </div>
          </div>
        ) : (
          <Suspense fallback={<CardSkeletonGrid count={recentListings.length} />}>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
              {recentListings.map((listing, idx) => (
                <ScrollReveal key={listing.id} delay={Math.min(idx * 0.04, 0.24)}>
                  <ProductCard listing={listing} />
                </ScrollReveal>
              ))}
            </div>
          </Suspense>
        )}
      </section>

      {/* 5. How it works (solid mint band) */}
      <HowItWorks />

      {/* 6. Trust bento (cream canvas) */}
      <TrustBanner />

      {/* 7. Closing CTA (solid plum band) */}
      <ClosingCTA />
    </div>
  );
}
