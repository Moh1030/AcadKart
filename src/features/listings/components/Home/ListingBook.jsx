import { useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { BadgeCheck, Plus, ArrowRight, MapPin } from 'lucide-react';
import { useListings } from '@/features/listings/hooks/useListings';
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

function PhotoPageFace({ item, eager = false, portrait = false }) {
  return (
    <div
      className="relative w-full h-full bg-cream overflow-hidden"
      style={{
        borderRadius: portrait ? '10px 10px 0 0' : '10px 0 0 10px',
        border: '1px solid rgb(var(--plum) / 0.25)',
      }}
    >
      <div className="relative w-full h-full bg-mint/25" style={{ padding: portrait ? '3.5cqw' : '4cqw' }}>
        <div
          className="w-full h-full overflow-hidden bg-mint"
          style={{
            borderRadius: '8px',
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
        </div>
      </div>

      {/* Gutter shading next to spine (flat plum/10, no gradient) */}
      {!portrait && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 bg-plum/10"
          style={{ width: '3cqw' }}
        />
      )}
    </div>
  );
}

function DetailsPageFace({ item, location, portrait = false }) {
  if (!item) return null;
  const distance = haversineKm(location, item.location);
  const isRent = item.listingType === 'rent';

  return (
    <div
      className="relative w-full h-full bg-cream overflow-hidden text-left"
      style={{
        borderRadius: portrait ? '0 0 10px 10px' : '0 10px 10px 0',
        border: '1px solid rgb(var(--plum) / 0.25)',
      }}
    >
      {/* Gutter shading next to spine (flat plum/10, no gradient) */}
      {!portrait && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 bg-plum/10 z-10"
          style={{ width: '3cqw' }}
        />
      )}

      <div
        className="relative z-20 w-full h-full bg-mint/25 flex flex-col justify-between min-w-0 min-h-0"
        style={{
          padding: portrait ? '4cqw' : '4.5cqw 4.5cqw 4.5cqw 5.5cqw',
          gap: portrait ? '1.6cqw' : '2cqw',
        }}
      >
        <div className="flex flex-col min-w-0" style={{ gap: portrait ? '1.2cqw' : '1.9cqw' }}>
          <span
            className="font-mono uppercase tracking-[0.12em] text-plum/70 truncate block"
            style={{ fontSize: portrait ? 'clamp(9px, 2.4cqw, 11px)' : 'clamp(9px, 1.65cqw, 11.5px)' }}
          >
            {item.category || 'Campus listing'}
          </span>

          <h3
            className="font-sans font-semibold text-plum leading-[1.15] line-clamp-2 min-w-0"
            style={{
              fontSize: portrait ? 'clamp(14px, 4.2cqw, 19px)' : 'clamp(13px, 3.2cqw, 23px)',
              letterSpacing: '-0.02em',
            }}
          >
            {item.title}
          </h3>

          <div className="flex flex-wrap items-center" style={{ gap: '1.2cqw' }}>
            <span
              className="inline-flex items-center rounded-full bg-plum text-cream font-mono font-medium"
              style={{
                padding: portrait ? '0.8cqw 2.4cqw' : '0.65cqw 1.8cqw',
                fontSize: portrait ? 'clamp(11px, 2.9cqw, 13px)' : 'clamp(10px, 1.85cqw, 13.5px)',
              }}
            >
              {formatListingPrice(item)}
            </span>
            {isRent && (
              <span
                className="inline-flex items-center rounded-full bg-mint text-plum border border-plum/30 font-mono font-medium"
                style={{
                  padding: '0.45cqw 1.4cqw',
                  fontSize: 'clamp(9px, 1.45cqw, 11px)',
                }}
              >
                For rent
              </span>
            )}
            {isRent && typeof item.deposit === 'number' && item.deposit > 0 && (
              <span
                className="font-mono text-plum/75"
                style={{ fontSize: 'clamp(9px, 1.55cqw, 11.5px)' }}
              >
                Deposit {formatPrice(item.deposit)}
              </span>
            )}
          </div>

          <div
            className="flex flex-wrap items-center text-plum/70 font-mono min-w-0"
            style={{
              fontSize: portrait ? 'clamp(9.5px, 2.3cqw, 11.5px)' : 'clamp(9.5px, 1.55cqw, 11.5px)',
              gap: '0.8cqw',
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

          {!portrait && (
            <>
              <div
                className="flex items-center gap-1.5 text-plum/85 font-sans font-medium min-w-0"
                style={{ fontSize: 'clamp(10.5px, 1.8cqw, 12.5px)' }}
              >
                <span className="truncate">{item.sellerName || 'Student'}</span>
                {item.sellerVerified && (
                  <BadgeCheck className="w-3.5 h-3.5 text-plum shrink-0" strokeWidth={1.9} />
                )}
              </div>

              {item.description && (
                <p
                  className="text-plum/75 leading-[1.45] line-clamp-3 min-w-0"
                  style={{ fontSize: 'clamp(10.5px, 1.95cqw, 13px)' }}
                >
                  {item.description}
                </p>
              )}
            </>
          )}
        </div>

        {/* Quiet non-interactive label (whole book is the single link) */}
        <div
          className="flex items-center gap-1.5 font-sans font-semibold text-plum shrink-0"
          style={{ fontSize: portrait ? 'clamp(11px, 2.8cqw, 13px)' : 'clamp(11px, 1.85cqw, 13px)' }}
        >
          <span>View listing</span>
          <ArrowRight
            className="w-3.5 h-3.5 transition-transform duration-200 group-hover/book:translate-x-[3px]"
            strokeWidth={1.75}
          />
        </div>
      </div>
    </div>
  );
}

/** 7 stacked sheet layers giving genuine paper thickness along outer & bottom edges */
function PaperBlock({ side }) {
  const sheets = [1, 2, 3, 4, 5, 6, 7];
  return (
    <>
      {sheets.map((k) => (
        <span
          key={`${side}-${k}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 bg-mint/25 border border-plum/25"
          style={{
            width: '50%',
            left: side === 'left' ? `${-k * 0.25}cqw` : undefined,
            right: side === 'right' ? `${-k * 0.25}cqw` : undefined,
            bottom: `${-k * 0.25}cqw`,
            top: `${k * 0.12}cqw`,
            borderRadius: side === 'left' ? '10px 0 0 10px' : '0 10px 10px 0',
            transform: `translateZ(${-k * 0.42}cqw)`,
            zIndex: 10 - k,
          }}
        />
      ))}
    </>
  );
}

function PortraitPaperBlock() {
  const sheets = [1, 2, 3, 4, 5, 6, 7];
  return (
    <>
      {sheets.map((k) => (
        <span
          key={`p-${k}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-mint/25 border border-plum/25"
          style={{
            borderRadius: '10px',
            transform: `translate3d(${k * 0.35}cqw, ${k * 0.35}cqw, ${-k * 0.5}cqw)`,
            zIndex: 10 - k,
          }}
        />
      ))}
    </>
  );
}

export default function ListingBook() {
  const { listings, loading } = useListings();
  const { location } = useGeolocation();
  const prefersReduced = useReducedMotion();
  const bookRef = useRef(null);

  const items = useMemo(
    () =>
      listings
        .filter((l) => !l.status || l.status === 'active')
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
        .slice(0, BOOK.MAX_ITEMS),
    [listings]
  );

  const { index, nextIndex, isFlipping, flipProps } = useBookRotation(items, bookRef);
  const currentItem = items[index];
  const destItem = items[nextIndex];

  const flipEase = BOOK.EASE;
  const flipSec = BOOK.FLIP_MS / 1000;

  // Loading skeleton reserving exact aspect ratio
  if (loading) {
    return (
      <div
        className="w-full max-w-[40rem] lg:max-w-none mx-auto lg:ml-auto"
        style={{ width: 'min(100%, calc((100svh - var(--header-h) - 4rem) * 1.5))' }}
      >
        <div className="hidden sm:block w-full aspect-[3/2] rounded-[18px] bg-plum/15 animate-shimmer" />
        <div className="sm:hidden w-full aspect-[3/4] rounded-[18px] bg-plum/15 animate-shimmer" />
      </div>
    );
  }

  // Empty state (0 listings) -> entire book links to /sell
  if (items.length === 0) {
    return (
      <div
        className="w-full max-w-[40rem] lg:max-w-none mx-auto lg:ml-auto"
        style={{ width: 'min(100%, calc((100svh - var(--header-h) - 4rem) * 1.5))' }}
      >
        <Link
          to="/sell"
          aria-label={`Be the first to list on ${BRAND.name}`}
          className="group/book block relative w-full aspect-[3/4] sm:aspect-[3/2] rounded-[18px] bg-plum p-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum"
          style={{ containerType: 'inline-size' }}
        >
          <div className="w-full h-full grid grid-cols-1 sm:grid-cols-2 rounded-[10px] overflow-hidden bg-cream">
            <div className="bg-mint flex items-center justify-center p-6 border-b sm:border-b-0 sm:border-r border-plum/20">
              <div className="w-16 h-16 rounded-full border border-plum/30 bg-cream flex items-center justify-center text-plum">
                <Plus className="w-8 h-8" strokeWidth={1.6} />
              </div>
            </div>
            <div className="bg-mint/25 p-6 flex flex-col justify-center items-start gap-3 text-left">
              <span className="eyebrow">Empty book</span>
              <h3 className="font-display text-2xl font-semibold text-plum leading-snug">
                Be the first to list
              </h3>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-plum">
                Sell something
                <ArrowRight className="w-4 h-4 transition-transform group-hover/book:translate-x-1" strokeWidth={1.75} />
              </span>
            </div>
          </div>
        </Link>
      </div>
    );
  }

  return (
    <div
      ref={bookRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Latest listings"
      className="relative w-full max-w-[40rem] lg:max-w-none mx-auto lg:ml-auto pb-8"
      style={{
        width: 'min(100%, calc((100svh - var(--header-h) - 5.5rem) * 1.5))',
        containerType: 'inline-size',
        perspective: '2000px',
      }}
      {...flipProps}
    >
      {/* Flat ellipse table shadow (no blur, no gradient) */}
      <span
        aria-hidden="true"
        className="pointer-events-none hidden sm:block mx-auto bg-plum/10 rounded-full"
        style={{
          position: 'absolute',
          left: '4%',
          right: '4%',
          bottom: '0.5cqw',
          height: '6cqw',
          zIndex: 0,
        }}
      />

      {/* ── DESKTOP / TABLET REAL 3D OPEN BOOK (≥640px) ─────────────────── */}
      <div
        className="hidden sm:block relative w-full aspect-[3/2]"
        style={{
          transform: prefersReduced ? 'none' : 'rotateX(16deg)',
          transformOrigin: '50% 100%',
          transformStyle: 'preserve-3d',
          zIndex: 1,
        }}
      >
        {/* Layer 1: Back cover board */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bg-plum/85 border border-plum"
          style={{
            left: '-3cqw',
            right: '-3cqw',
            bottom: '-3cqw',
            top: '-1.5cqw',
            borderRadius: '18px',
            transform: 'translateZ(-5cqw)',
          }}
        />

        {/* Layer 2: Cover thickness board with visible mint/50 bottom hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bg-plum border-b border-mint/50"
          style={{
            left: '-2.6cqw',
            right: '-2.6cqw',
            bottom: '-2.4cqw',
            top: '-1.2cqw',
            borderRadius: '16px',
            transform: 'translateZ(-3.2cqw)',
          }}
        />

        {/* Layer 3: 7-sheet paper blocks on both sides */}
        <PaperBlock side="left" />
        <PaperBlock side="right" />

        {/* Layer 4: Center 2.4cqw plum spine gutter with mint/50 side lines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 bg-plum border-x border-mint/50 z-20"
          style={{
            width: '2.4cqw',
            transform: 'translateX(-50%) translateZ(-0.2cqw)',
          }}
        />

        {/* Layer 5: Entire clickable spread wrapped in ONE <Link> */}
        <Link
          to={`/listing/${currentItem.id}`}
          aria-label={`View listing: ${currentItem.title}, ${formatListingPrice(currentItem)}`}
          className={`group/book block relative w-full h-full rounded-[10px] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-plum cursor-pointer z-30 transition-transform duration-200 ${
            isFlipping ? 'pointer-events-none' : ''
          }`}
          style={{
            transformStyle: 'preserve-3d',
          }}
        >
          {prefersReduced ? (
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentItem.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="w-full h-full grid grid-cols-2"
              >
                <PhotoPageFace item={currentItem} eager={index === 0} />
                <DetailsPageFace item={currentItem} location={location} />
              </motion.div>
            </AnimatePresence>
          ) : (
            <div className="relative w-full h-full" style={{ transformStyle: 'preserve-3d' }}>
              {/* Static base left page — tilted +3deg around spine */}
              <div
                className="absolute inset-y-0 left-0 w-1/2 z-[1] transition-transform duration-200 [transform:rotateY(3deg)] group-hover/book:[transform:rotateY(3deg)_translateZ(0.6cqw)]"
                style={{
                  transformOrigin: 'right center',
                }}
              >
                <PhotoPageFace item={currentItem} eager={index === 0} />
              </div>

              {/* Static base right page — tilted -3deg around spine */}
              <div
                className="absolute inset-y-0 right-0 w-1/2 z-[1] transition-transform duration-200 [transform:rotateY(-3deg)] group-hover/book:[transform:rotateY(-3deg)_translateZ(0.6cqw)]"
                style={{
                  transformOrigin: 'left center',
                }}
              >
                <DetailsPageFace
                  item={isFlipping ? destItem : currentItem}
                  location={location}
                />
              </div>

              {/* Flat plum curl opacity overlay during flip */}
              {isFlipping && (
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0.1, 0] }}
                  transition={{ duration: flipSec, ease: flipEase }}
                  className="pointer-events-none absolute inset-0 rounded-[10px] bg-plum z-[5]"
                />
              )}

              {/* Layer 6: Turning leaf with 2 thin backing sheets for paper feel */}
              {isFlipping && (
                <motion.div
                  key={`leaf-${index}-${nextIndex}`}
                  initial={{ rotateY: -3 }}
                  animate={{ rotateY: -180 }}
                  transition={{ duration: flipSec, ease: flipEase }}
                  className="absolute inset-y-0 right-0 w-1/2 z-20"
                  style={{
                    transformOrigin: 'left center',
                    transformStyle: 'preserve-3d',
                    willChange: 'transform',
                  }}
                >
                  {/* 2 thin inner paper layers */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-mint/40 border border-plum/20"
                    style={{ borderRadius: '0 10px 10px 0', transform: 'translateZ(-0.18cqw)' }}
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-cream border border-plum/20"
                    style={{ borderRadius: '0 10px 10px 0', transform: 'translateZ(-0.36cqw)' }}
                  />

                  {/* Front face: current details */}
                  <div
                    className="absolute inset-0"
                    style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                  >
                    <DetailsPageFace item={currentItem} location={location} />
                  </div>

                  {/* Back face: next photo landing on left */}
                  <div
                    className="absolute inset-0"
                    style={{
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                    }}
                  >
                    <PhotoPageFace item={destItem} eager />
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </Link>
      </div>

      {/* ── MOBILE SINGLE PORTRAIT PAGE (<640px) ───────────────────────── */}
      <div
        className="sm:hidden relative w-full aspect-[3/4]"
        style={{ perspective: '1400px', transformStyle: 'preserve-3d' }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bg-plum"
          style={{
            left: '-2cqw',
            right: '-3cqw',
            bottom: '-3cqw',
            top: '-1.5cqw',
            borderRadius: '16px',
            transform: 'translateZ(-4cqw)',
          }}
        />
        <PortraitPaperBlock />

        <Link
          to={`/listing/${currentItem.id}`}
          aria-label={`View listing: ${currentItem.title}, ${formatListingPrice(currentItem)}`}
          className={`group/book block relative w-full h-full z-20 cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum ${
            isFlipping ? 'pointer-events-none' : ''
          }`}
        >
          {prefersReduced ? (
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`mob-${currentItem.id}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="w-full h-full flex flex-col rounded-[10px] overflow-hidden"
              >
                <div className="h-[55%] shrink-0">
                  <PhotoPageFace item={currentItem} eager={index === 0} portrait />
                </div>
                <div className="h-[45%] shrink-0">
                  <DetailsPageFace item={currentItem} location={location} portrait />
                </div>
              </motion.div>
            </AnimatePresence>
          ) : (
            <div className="relative w-full h-full" style={{ transformStyle: 'preserve-3d' }}>
              <div className="absolute inset-0 flex flex-col rounded-[10px] overflow-hidden z-[1]">
                <div className="h-[55%] shrink-0">
                  <PhotoPageFace item={isFlipping ? destItem : currentItem} eager={!isFlipping && index === 0} portrait />
                </div>
                <div className="h-[45%] shrink-0">
                  <DetailsPageFace item={isFlipping ? destItem : currentItem} location={location} portrait />
                </div>
              </div>

              {isFlipping && (
                <motion.div
                  key={`mob-leaf-${index}-${nextIndex}`}
                  initial={{ rotateY: 0 }}
                  animate={{ rotateY: -180 }}
                  transition={{ duration: flipSec, ease: flipEase }}
                  className="absolute inset-0 flex flex-col rounded-[10px] overflow-hidden z-20"
                  style={{
                    transformOrigin: 'left center',
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    willChange: 'transform',
                  }}
                >
                  <div className="h-[55%] shrink-0">
                    <PhotoPageFace item={currentItem} eager portrait />
                  </div>
                  <div className="h-[45%] shrink-0">
                    <DetailsPageFace item={currentItem} location={location} portrait />
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </Link>
      </div>
    </div>
  );
}
