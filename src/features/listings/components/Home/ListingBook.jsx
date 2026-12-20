import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Heart,
  BadgeCheck,
  Plus,
  ArrowRight,
  MapPin,
} from 'lucide-react';
import { useListings } from '@/features/listings/hooks/useListings';
import { useWishlist } from '@/features/listings/hooks/useWishlist';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useBookRotation } from '@/features/listings/hooks/useBookRotation';
import { BOOK } from '@/features/listings/components/Home/listingBook.config';
import {
  formatListingPrice,
  formatPrice,
  formatTimeAgo,
  isRecentlyListed,
} from '@/utils/format';
import { haversineKm, formatDistance } from '@/utils/geo';
import { BRAND } from '@/config/brand';
import ListingImage from '@/components/ui/ListingImage';
import PremiumButton from '@/components/ui/PremiumButton';
import ClickSpark from '@/components/reactbits/ClickSpark/ClickSpark';

function formatPageNum(n) {
  return String(n).padStart(2, '0');
}

function getCoverUrl(item) {
  if (!item) return '';
  if (Array.isArray(item.images) && item.images.length > 0) return item.images[0];
  if (typeof item.images === 'string') return item.images;
  return '';
}

function getTimeLabel(ts) {
  if (isRecentlyListed(ts)) return 'just listed';
  const rel = formatTimeAgo(ts);
  if (rel === 'just now') return rel;
  return rel.endsWith('m') || rel.endsWith('h') || rel.endsWith('d') ? `${rel} ago` : rel;
}

function PhotoPage({ item, pageIndex, eager = false, onEdgeClick, side = 'left' }) {
  return (
    <div
      className="relative w-full h-full bg-cream overflow-hidden"
      style={{
        borderRadius: side === 'portrait' ? '12px' : '12px 0 0 12px',
        border: '1px solid rgb(var(--plum) / 0.2)',
      }}
    >
      <div className="w-full h-full bg-mint/25" style={{ padding: '4.5cqw' }}>
        <div
          className="relative w-full h-full overflow-hidden bg-mint"
          style={{
            borderRadius: '10px',
            border: '1px solid rgb(var(--plum) / 0.25)',
          }}
        >
          <ListingImage
            src={getCoverUrl(item)}
            alt={item?.title || ''}
            category={item?.category}
            title={item?.title}
            eager={eager}
          />
          {typeof pageIndex === 'number' && (
            <span
              className="absolute font-mono font-medium text-plum/80 bg-cream/95 border border-plum/20 rounded-[4px]"
              style={{
                bottom: '2.2cqw',
                left: '2.2cqw',
                padding: '0.5cqw 1.4cqw',
                fontSize: 'clamp(10px, 1.7cqw, 12px)',
              }}
            >
              {formatPageNum(pageIndex + 1)}
            </span>
          )}
        </div>
      </div>
      {onEdgeClick && (
        <button
          type="button"
          tabIndex={-1}
          aria-label="Previous listing"
          onClick={(e) => {
            e.stopPropagation();
            onEdgeClick();
          }}
          className="absolute inset-y-0 left-0 w-[12%] cursor-w-resize bg-transparent border-0"
        />
      )}
    </div>
  );
}

function DetailsPage({ item, location, isWished, onToggleWish, onEdgeClick, compact = false }) {
  if (!item) return null;
  const distance = haversineKm(location, item.location);
  const isRent = item.listingType === 'rent';

  return (
    <div
      className="relative w-full h-full bg-cream overflow-hidden text-left"
      style={{
        borderRadius: compact ? '0 0 12px 12px' : '0 12px 12px 0',
        border: '1px solid rgb(var(--plum) / 0.2)',
      }}
    >
      <div
        className="w-full h-full bg-mint/25 flex flex-col justify-between min-w-0 min-h-0"
        style={{
          padding: compact ? '4.5cqw' : '5cqw',
          gap: compact ? '1.8cqw' : '2.2cqw',
        }}
      >
        <div className="min-w-0 flex flex-col" style={{ gap: compact ? '1.4cqw' : '2cqw' }}>
          {/* Category eyebrow */}
          <span
            className="font-mono uppercase tracking-[0.12em] text-plum/70 truncate block"
            style={{ fontSize: 'clamp(10px, 1.7cqw, 12px)' }}
          >
            {item.category || 'Campus listing'}
          </span>

          {/* Title */}
          <h3
            className="font-sans font-semibold text-plum leading-[1.16] line-clamp-2 min-w-0"
            style={{
              fontSize: compact ? 'clamp(15px, 4.4cqw, 20px)' : 'clamp(14px, 3.3cqw, 24px)',
              letterSpacing: '-0.02em',
            }}
          >
            {item.title}
          </h3>

          {/* Price + rent tags */}
          <div className="flex flex-wrap items-center" style={{ gap: '1.4cqw' }}>
            <span
              className="inline-flex items-center rounded-full bg-plum text-cream font-mono font-medium"
              style={{
                padding: compact ? '0.8cqw 2.4cqw' : '0.7cqw 1.9cqw',
                fontSize: compact ? 'clamp(11px, 3cqw, 14px)' : 'clamp(11px, 1.9cqw, 14px)',
              }}
            >
              {formatListingPrice(item)}
            </span>
            {isRent && (
              <span
                className="inline-flex items-center rounded-full bg-mint text-plum border border-plum/30 font-mono font-medium"
                style={{
                  padding: '0.5cqw 1.5cqw',
                  fontSize: 'clamp(9px, 1.5cqw, 11px)',
                }}
              >
                For rent
              </span>
            )}
            {isRent && typeof item.deposit === 'number' && item.deposit > 0 && (
              <span
                className="font-mono text-plum/75"
                style={{ fontSize: 'clamp(10px, 1.6cqw, 12px)' }}
              >
                Deposit {formatPrice(item.deposit)}
              </span>
            )}
          </div>

          {/* Meta row */}
          <div
            className="flex flex-wrap items-center text-plum/70 font-mono min-w-0"
            style={{
              fontSize: compact ? 'clamp(10px, 2.5cqw, 12px)' : 'clamp(10px, 1.6cqw, 12px)',
              gap: '1cqw',
            }}
          >
            {item.condition && <span>{item.condition}</span>}
            {item.condition && <span aria-hidden="true">·</span>}
            <span className="inline-flex items-center gap-0.5 truncate">
              <MapPin className="w-3 h-3 shrink-0" strokeWidth={1.75} />
              {formatDistance(distance)}
            </span>
            <span aria-hidden="true">·</span>
            <span>{getTimeLabel(item.createdAt)}</span>
          </div>

          {/* Seller & description (full right page only) */}
          {!compact && (
            <>
              <div
                className="flex items-center gap-1.5 text-plum/85 font-sans font-medium min-w-0"
                style={{ fontSize: 'clamp(11px, 1.85cqw, 13px)' }}
              >
                <span className="truncate">{item.sellerName || 'Student'}</span>
                {item.sellerVerified && (
                  <BadgeCheck className="w-3.5 h-3.5 text-plum shrink-0" strokeWidth={1.9} />
                )}
              </div>

              {item.description && (
                <p
                  className="text-plum/75 leading-[1.45] line-clamp-3 min-w-0"
                  style={{ fontSize: 'clamp(11px, 2cqw, 13.5px)' }}
                >
                  {item.description}
                </p>
              )}
            </>
          )}
        </div>

        {/* Actions */}
        <div
          className="flex items-center justify-between gap-2 pt-1 shrink-0 relative z-20"
          onClick={(e) => e.stopPropagation()}
        >
          <PremiumButton
            to={`/listing/${item.id}`}
            size="sm"
            showArrow={false}
            className="whitespace-nowrap"
          >
            View listing
          </PremiumButton>

          <ClickSpark sparkColor="rgb(var(--plum))">
            <button
              type="button"
              aria-label={isWished ? 'Remove from wishlist' : 'Save to wishlist'}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onToggleWish?.(item.id);
              }}
              className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                isWished
                  ? 'bg-plum text-cream border-plum'
                  : 'bg-cream text-plum border-plum/30 hover:bg-mint'
              }`}
            >
              <Heart className={`w-4 h-4 ${isWished ? 'fill-cream' : ''}`} strokeWidth={1.75} />
            </button>
          </ClickSpark>
        </div>
      </div>

      {/* Outer-edge 10% click hit area to turn forward */}
      {onEdgeClick && (
        <button
          type="button"
          tabIndex={-1}
          aria-label="Next listing"
          onClick={(e) => {
            e.stopPropagation();
            onEdgeClick();
          }}
          className="absolute inset-y-0 right-0 w-[10%] cursor-e-resize bg-transparent border-0 z-10"
        />
      )}
    </div>
  );
}

function StackedEdgeLines({ portrait = false }) {
  return (
    <>
      {[1, 2, 3].map((n) => (
        <span
          key={n}
          aria-hidden="true"
          className="pointer-events-none absolute border-b border-r border-plum/30"
          style={{
            inset: portrait ? `${n * 2}px ${-n * 2}px ${-n * 2}px ${n * 2}px` : `${n * 2}px ${-n * 2}px ${-n * 2}px ${n * 2}px`,
            borderRadius: '12px',
            zIndex: 0,
          }}
        />
      ))}
    </>
  );
}

export default function ListingBook() {
  const { listings, loading } = useListings();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { location } = useGeolocation();
  const prefersReduced = useReducedMotion();

  const bookRef = useRef(null);
  const touchStartX = useRef(null);
  const [swipeDelta, setSwipeDelta] = useState(0);

  const items = useMemo(
    () =>
      listings
        .filter((l) => !l.status || l.status === 'active')
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
        .slice(0, BOOK.MAX_ITEMS),
    [listings]
  );

  const {
    index,
    nextIndex,
    direction,
    isFlipping,
    userPaused,
    lastNavManual,
    next,
    prev,
    togglePause,
    flipProps,
  } = useBookRotation(items, bookRef);

  const currentItem = items[index];
  const destItem = items[nextIndex];
  const hasMultiple = items.length >= 2;

  const handleKeyDown = (e) => {
    if (!hasMultiple) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      next();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prev();
    }
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    setSwipeDelta(0);
  };

  const handleTouchMove = (e) => {
    if (touchStartX.current === null) return;
    setSwipeDelta(e.touches[0].clientX - touchStartX.current);
  };

  const handleTouchEnd = () => {
    if (touchStartX.current === null || !hasMultiple) {
      touchStartX.current = null;
      return;
    }
    if (swipeDelta < -40) next();
    else if (swipeDelta > 40) prev();
    touchStartX.current = null;
    setSwipeDelta(0);
  };

  // Loading skeleton reserving exact aspect ratio (no CLS)
  if (loading) {
    return (
      <div className="w-full max-w-[clamp(22rem,44vw,46rem)] lg:ml-auto mx-auto lg:mx-0">
        <div className="hidden sm:block w-full aspect-[3/2] rounded-[18px] bg-plum p-2">
          <div className="w-full h-full rounded-[12px] bg-cream p-2 grid grid-cols-2 gap-2">
            <div className="w-full h-full rounded-[10px] animate-shimmer" />
            <div className="w-full h-full rounded-[10px] animate-shimmer" />
          </div>
        </div>
        <div className="sm:hidden w-full aspect-[3/4] rounded-[18px] bg-plum p-2">
          <div className="w-full h-full rounded-[12px] animate-shimmer" />
        </div>
      </div>
    );
  }

  // Empty state (0 listings)
  if (items.length === 0) {
    return (
      <div className="w-full max-w-[clamp(22rem,44vw,46rem)] lg:ml-auto mx-auto lg:mx-0">
        <div
          className="relative w-full aspect-[3/4] sm:aspect-[3/2] rounded-[18px] bg-plum p-2"
          style={{ containerType: 'inline-size' }}
        >
          <div className="relative z-10 w-full h-full grid grid-cols-1 sm:grid-cols-2 rounded-[12px] overflow-hidden bg-cream">
            <div className="bg-mint flex items-center justify-center p-6 border-b sm:border-b-0 sm:border-r border-plum/20">
              <div className="w-16 h-16 rounded-full border border-plum/30 bg-cream flex items-center justify-center text-plum">
                <Plus className="w-8 h-8" strokeWidth={1.6} />
              </div>
            </div>
            <div className="bg-mint/25 p-6 flex flex-col justify-center items-start gap-4 text-left">
              <span className="eyebrow">Empty book</span>
              <h3 className="font-display text-2xl font-semibold text-plum leading-snug">
                Be the first to list on {BRAND.name}
              </h3>
              <PremiumButton to="/sell" size="sm">
                Sell something
              </PremiumButton>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const flipEase = BOOK.EASE;
  const flipSec = BOOK.FLIP_MS / 1000;

  // Base layers while flipping vs resting
  const baseLeftItem = isFlipping && direction === -1 ? destItem : currentItem;
  const baseLeftIdx = isFlipping && direction === -1 ? nextIndex : index;
  const baseRightItem = isFlipping && direction === 1 ? destItem : currentItem;

  return (
    <div
      ref={bookRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Latest listings"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="w-full max-w-[clamp(22rem,44vw,46rem)] lg:ml-auto mx-auto lg:mx-0 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-plum rounded-[20px]"
      {...flipProps}
    >
      {/* Visually hidden aria-live region — polite ONLY on manual nav */}
      <div
        className="sr-only"
        aria-live={lastNavManual ? 'polite' : 'off'}
        aria-atomic="true"
      >
        {`Listing ${index + 1} of ${items.length}: ${currentItem.title}, ${formatListingPrice(currentItem)}`}
      </div>

      {/* ── DESKTOP / TABLET OPEN-BOOK SPREAD (≥640px) ─────────────────── */}
      <div
        className="hidden sm:block relative w-full aspect-[3/2] rounded-[18px] bg-plum p-2"
        style={{ containerType: 'inline-size', perspective: '1800px' }}
      >
        <div className="relative w-full h-full">
          <StackedEdgeLines />

          {prefersReduced ? (
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentItem.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="relative z-10 w-full h-full grid grid-cols-2"
              >
                <PhotoPage
                  item={currentItem}
                  pageIndex={index}
                  eager={index === 0}
                  onEdgeClick={hasMultiple ? prev : undefined}
                />
                <DetailsPage
                  item={currentItem}
                  location={location}
                  isWished={isInWishlist(currentItem.id)}
                  onToggleWish={toggleWishlist}
                  onEdgeClick={hasMultiple ? next : undefined}
                />
              </motion.div>
            </AnimatePresence>
          ) : (
            <div className="relative z-10 w-full h-full" style={{ transformStyle: 'preserve-3d' }}>
              {/* Layer 1: Static base left page */}
              <div className="absolute inset-y-0 left-0 w-1/2 z-[1]">
                <PhotoPage
                  item={baseLeftItem}
                  pageIndex={baseLeftIdx}
                  eager={baseLeftIdx === 0}
                  onEdgeClick={hasMultiple ? prev : undefined}
                />
              </div>

              {/* Layer 2: Static base right page */}
              <div className="absolute inset-y-0 right-0 w-1/2 z-[1]">
                <DetailsPage
                  item={baseRightItem}
                  location={location}
                  isWished={isInWishlist(baseRightItem.id)}
                  onToggleWish={toggleWishlist}
                  onEdgeClick={hasMultiple ? next : undefined}
                />
              </div>

              {/* Layer 4: Flat plum curl opacity overlay (no gradient, no blur, no shadow) */}
              {isFlipping && (
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0.1, 0] }}
                  transition={{ duration: flipSec, ease: flipEase }}
                  className="pointer-events-none absolute inset-0 rounded-[12px] bg-plum z-[5]"
                />
              )}

              {/* Layer 3: Turning leaf — forward (right -> left) */}
              {isFlipping && direction === 1 && (
                <motion.div
                  key={`fwd-${index}-${nextIndex}`}
                  initial={{ rotateY: 0 }}
                  animate={{ rotateY: -180 }}
                  transition={{ duration: flipSec, ease: flipEase }}
                  className="absolute inset-y-0 right-0 w-1/2 z-20"
                  style={{
                    transformOrigin: 'left center',
                    transformStyle: 'preserve-3d',
                    willChange: 'transform',
                  }}
                >
                  {/* Front face: current right details */}
                  <div
                    className="absolute inset-0"
                    style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                  >
                    <DetailsPage
                      item={currentItem}
                      location={location}
                      isWished={isInWishlist(currentItem.id)}
                      onToggleWish={toggleWishlist}
                    />
                  </div>
                  {/* Back face: next left photo */}
                  <div
                    className="absolute inset-0"
                    style={{
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                    }}
                  >
                    <PhotoPage item={destItem} pageIndex={nextIndex} eager />
                  </div>
                </motion.div>
              )}

              {/* Layer 3 (reverse): Turning leaf — backward (left -> right) */}
              {isFlipping && direction === -1 && (
                <motion.div
                  key={`bwd-${index}-${nextIndex}`}
                  initial={{ rotateY: 0 }}
                  animate={{ rotateY: 180 }}
                  transition={{ duration: flipSec, ease: flipEase }}
                  className="absolute inset-y-0 left-0 w-1/2 z-20"
                  style={{
                    transformOrigin: 'right center',
                    transformStyle: 'preserve-3d',
                    willChange: 'transform',
                  }}
                >
                  {/* Front face: current left photo */}
                  <div
                    className="absolute inset-0"
                    style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                  >
                    <PhotoPage item={currentItem} pageIndex={index} eager />
                  </div>
                  {/* Back face: previous right details */}
                  <div
                    className="absolute inset-0"
                    style={{
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                    }}
                  >
                    <DetailsPage
                      item={destItem}
                      location={location}
                      isWished={isInWishlist(destItem.id)}
                      onToggleWish={toggleWishlist}
                    />
                  </div>
                </motion.div>
              )}
            </div>
          )}

          {/* Center 6px vertical plum spine with 1px mint highlight on left edge */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[6px] bg-plum border-l border-mint z-30"
          />
        </div>
      </div>

      {/* ── MOBILE SINGLE PORTRAIT PAGE (<640px) ───────────────────────── */}
      <div
        className="sm:hidden relative w-full aspect-[3/4] rounded-[18px] bg-plum p-2"
        style={{ containerType: 'inline-size', perspective: '1400px' }}
      >
        <div className="relative w-full h-full">
          <StackedEdgeLines portrait />

          {prefersReduced ? (
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`mob-${currentItem.id}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="relative z-10 w-full h-full flex flex-col rounded-[12px] overflow-hidden"
              >
                <div className="h-[55%] shrink-0">
                  <PhotoPage item={currentItem} pageIndex={index} eager={index === 0} side="portrait" />
                </div>
                <div className="h-[45%] shrink-0">
                  <DetailsPage
                    item={currentItem}
                    location={location}
                    isWished={isInWishlist(currentItem.id)}
                    onToggleWish={toggleWishlist}
                    compact
                  />
                </div>
              </motion.div>
            </AnimatePresence>
          ) : (
            <div className="relative z-10 w-full h-full" style={{ transformStyle: 'preserve-3d' }}>
              {/* Underneath destination portrait page */}
              <div className="absolute inset-0 flex flex-col rounded-[12px] overflow-hidden z-[1]">
                <div className="h-[55%] shrink-0">
                  <PhotoPage
                    item={isFlipping ? destItem : currentItem}
                    pageIndex={isFlipping ? nextIndex : index}
                    eager={!isFlipping && index === 0}
                    side="portrait"
                  />
                </div>
                <div className="h-[45%] shrink-0">
                  <DetailsPage
                    item={isFlipping ? destItem : currentItem}
                    location={location}
                    isWished={isInWishlist((isFlipping ? destItem : currentItem).id)}
                    onToggleWish={toggleWishlist}
                    compact
                  />
                </div>
              </div>

              {/* Turning portrait leaf pivoting at LEFT edge */}
              {isFlipping && (
                <motion.div
                  key={`mob-leaf-${index}-${nextIndex}`}
                  initial={{ rotateY: 0 }}
                  animate={{ rotateY: direction === 1 ? -180 : 180 }}
                  transition={{ duration: flipSec, ease: flipEase }}
                  className="absolute inset-0 flex flex-col rounded-[12px] overflow-hidden z-20"
                  style={{
                    transformOrigin: 'left center',
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    willChange: 'transform',
                  }}
                >
                  <div className="h-[55%] shrink-0">
                    <PhotoPage item={currentItem} pageIndex={index} eager side="portrait" />
                  </div>
                  <div className="h-[45%] shrink-0">
                    <DetailsPage
                      item={currentItem}
                      location={location}
                      isWished={isInWishlist(currentItem.id)}
                      onToggleWish={toggleWishlist}
                      compact
                    />
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── CONTROLS (only when ≥2 listings) ──────────────────────────── */}
      {hasMultiple && (
        <div className="mt-4 flex items-center justify-between gap-4">
          <span className="font-mono text-xs font-medium text-plum/80 tabular-nums">
            {formatPageNum(index + 1)} / {formatPageNum(items.length)}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous listing"
              className="w-9 h-9 rounded-full border border-plum/25 flex items-center justify-center text-plum hover:bg-mint transition-colors"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next listing"
              className="w-9 h-9 rounded-full border border-plum/25 flex items-center justify-center text-plum hover:bg-mint transition-colors"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={togglePause}
              aria-pressed={userPaused}
              aria-label={userPaused ? 'Play automatic page turns' : 'Pause automatic page turns'}
              className="w-9 h-9 rounded-full border border-plum/25 flex items-center justify-center text-plum hover:bg-mint transition-colors"
            >
              {userPaused ? (
                <Play className="w-3.5 h-3.5" strokeWidth={1.75} />
              ) : (
                <Pause className="w-3.5 h-3.5" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>
      )}

      {/* Quiet secondary action links replacing old bento split tile */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <Link to="/search?type=rent" className="btn-link text-sm">
          Rent instead of buying
          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
        </Link>
        <Link to="/sell" className="btn-link text-sm">
          Sell in 2 minutes
          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
        </Link>
      </div>
    </div>
  );
}
