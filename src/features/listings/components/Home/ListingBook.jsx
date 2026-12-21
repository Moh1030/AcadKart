import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  animate,
  useReducedMotion,
} from 'framer-motion';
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

// Inline SVG cloth-grain noise texture (plum/mint cover only; data URI)
const CLOTH_NOISE_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")";

// Horizontal paper-grain edge pattern (plum/6 at 0.35cqw pitch)
const PAPER_EDGE_GRAIN =
  'repeating-linear-gradient(to bottom, transparent 0, transparent 0.3cqw, rgb(var(--plum) / 0.06) 0.3cqw, rgb(var(--plum) / 0.06) 0.35cqw)';

// Diagonal paper sheen (mint/0 -> mint/18 -> mint/0)
const PAGE_SHEEN_GRADIENT =
  'linear-gradient(115deg, rgb(var(--mint) / 0) 20%, rgb(var(--mint) / 0.18) 50%, rgb(var(--mint) / 0) 80%)';

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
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

function PhotoPageFace({ item, eager = false, portrait = false }) {
  return (
    <div
      className="relative w-full h-full bg-cream overflow-hidden"
      style={{
        borderRadius: portrait ? '0.9cqw 0.9cqw 0 0' : '0.9cqw 0 0 0.9cqw',
        border: '1px solid rgb(var(--plum) / 0.25)',
      }}
    >
      <div
        className="relative w-full h-full bg-mint/25"
        style={{ padding: portrait ? '3.5cqw' : '4cqw' }}
      >
        <div
          className="relative w-full h-full overflow-hidden bg-mint"
          style={{
            borderRadius: '0.8cqw',
            border: '1px solid rgb(var(--plum) / 0.25)',
            boxShadow: 'inset 0 0 2cqw rgb(var(--plum) / 0.14)',
          }}
        >
          <ListingImage
            src={getCoverUrl(item)}
            alt={item?.title || ''}
            category={item?.category}
            title={item?.title}
            eager={eager}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ boxShadow: 'inset 0 0 2cqw rgb(var(--plum) / 0.14)' }}
          />
        </div>
      </div>

      {/* Diagonal page-light sheen */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: PAGE_SHEEN_GRADIENT }}
      />

      {/* Curved gutter shadow band + crease line next to spine */}
      {!portrait && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0"
            style={{
              width: '5cqw',
              backgroundImage: 'linear-gradient(to left, rgb(var(--plum) / 0.18), rgb(var(--plum) / 0))',
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 bg-plum/[0.12]"
            style={{ width: '0.5cqw' }}
          />
        </>
      )}
    </div>
  );
}

function DetailsPageFace({ item, location, folioNumber = 1, portrait = false }) {
  if (!item) return null;
  const distance = haversineKm(location, item.location);
  const isRent = item.listingType === 'rent';

  return (
    <div
      className="relative w-full h-full bg-cream overflow-hidden text-left"
      style={{
        borderRadius: portrait ? '0 0 0.9cqw 0.9cqw' : '0 0.9cqw 0.9cqw 0',
        border: '1px solid rgb(var(--plum) / 0.25)',
      }}
    >
      {/* Curved gutter shadow band + crease line next to spine */}
      {!portrait && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10"
            style={{
              width: '5cqw',
              backgroundImage: 'linear-gradient(to right, rgb(var(--plum) / 0.18), rgb(var(--plum) / 0))',
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 bg-plum/[0.12]"
            style={{ width: '0.5cqw' }}
          />
        </>
      )}

      {/* Diagonal page-light sheen */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10"
        style={{ backgroundImage: PAGE_SHEEN_GRADIENT }}
      />

      <div
        className="relative z-20 w-full h-full bg-mint/25 flex flex-col justify-between min-w-0 min-h-0"
        style={{
          padding: portrait ? '4cqw' : '3.6cqw 4.2cqw 3.8cqw 5.2cqw',
          gap: portrait ? '1.4cqw' : '1.4cqw',
        }}
      >
        <div className="flex flex-col min-w-0" style={{ gap: portrait ? '1.1cqw' : '1.65cqw' }}>
          {/* Decorative running header */}
          {!portrait && (
            <div className="flex items-center justify-between border-b border-plum/15 pb-[0.8cqw]">
              <span
                className="font-mono uppercase tracking-[0.14em] text-plum/50 truncate"
                style={{ fontSize: 'clamp(8px, 1.2cqw, 10px)' }}
              >
                Latest listings
              </span>
              <span
                className="font-mono uppercase tracking-[0.12em] text-plum/70 truncate"
                style={{ fontSize: 'clamp(8.5px, 1.35cqw, 10.5px)' }}
              >
                {item.category || 'Campus'}
              </span>
            </div>
          )}

          {portrait && (
            <span
              className="font-mono uppercase tracking-[0.12em] text-plum/70 truncate block"
              style={{ fontSize: 'clamp(9px, 2.4cqw, 11px)' }}
            >
              {item.category || 'Campus listing'}
            </span>
          )}

          <h3
            className="font-sans font-semibold text-plum leading-[1.14] line-clamp-2 min-w-0"
            style={{
              fontSize: portrait ? 'clamp(14px, 4.2cqw, 19px)' : 'clamp(13px, 3.1cqw, 22px)',
              letterSpacing: '-0.02em',
            }}
          >
            {item.title}
          </h3>

          <div className="flex flex-wrap items-center" style={{ gap: '1.1cqw' }}>
            <span
              className="inline-flex items-center rounded-full bg-plum text-cream font-mono font-medium"
              style={{
                padding: portrait ? '0.8cqw 2.4cqw' : '0.6cqw 1.7cqw',
                fontSize: portrait ? 'clamp(11px, 2.9cqw, 13px)' : 'clamp(10px, 1.8cqw, 13px)',
              }}
            >
              {formatListingPrice(item)}
            </span>
            {isRent && (
              <span
                className="inline-flex items-center rounded-full bg-mint text-plum border border-plum/30 font-mono font-medium"
                style={{
                  padding: '0.45cqw 1.3cqw',
                  fontSize: 'clamp(9px, 1.4cqw, 10.5px)',
                }}
              >
                For rent
              </span>
            )}
            {isRent && typeof item.deposit === 'number' && item.deposit > 0 && (
              <span
                className="font-mono text-plum/75"
                style={{ fontSize: 'clamp(9px, 1.5cqw, 11px)' }}
              >
                Deposit {formatPrice(item.deposit)}
              </span>
            )}
          </div>

          <div
            className="flex flex-wrap items-center text-plum/70 font-mono min-w-0"
            style={{
              fontSize: portrait ? 'clamp(9.5px, 2.3cqw, 11.5px)' : 'clamp(9px, 1.5cqw, 11px)',
              gap: '0.75cqw',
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
                style={{ fontSize: 'clamp(10px, 1.75cqw, 12.5px)' }}
              >
                <span className="truncate">{item.sellerName || 'Student'}</span>
                {item.sellerVerified && (
                  <BadgeCheck className="w-3.5 h-3.5 text-plum shrink-0" strokeWidth={1.9} />
                )}
              </div>

              {item.description && (
                <p
                  className="text-plum/75 leading-[1.45] line-clamp-3 min-w-0"
                  style={{ fontSize: 'clamp(10px, 1.85cqw, 12.5px)' }}
                >
                  {item.description}
                </p>
              )}
            </>
          )}
        </div>

        {/* Quiet non-interactive label + decorative folio number */}
        <div className="flex items-center justify-between gap-2 shrink-0">
          <div
            className="flex items-center gap-1.5 font-sans font-semibold text-plum"
            style={{ fontSize: portrait ? 'clamp(11px, 2.8cqw, 13px)' : 'clamp(11px, 1.8cqw, 13px)' }}
          >
            <span>View listing</span>
            <ArrowRight
              className="w-3.5 h-3.5 transition-transform duration-200 group-hover/book:translate-x-[3px]"
              strokeWidth={1.75}
            />
          </div>
          {!portrait && (
            <span
              aria-hidden="true"
              className="font-mono text-plum/[0.45] tabular-nums"
              style={{ fontSize: 'clamp(9px, 1.3cqw, 11px)' }}
            >
              {String(folioNumber).padStart(2, '0')}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/** 14-sheet paper block whose visible thickness tracks reading progress */
function PaperBlock({ side, visibleCount }) {
  const total = BOOK.SHEET_LAYERS;
  return (
    <>
      {Array.from({ length: total }, (_, i) => {
        const k = i + 1;
        const active = k <= visibleCount;
        return (
          <span
            key={`${side}-${k}`}
            aria-hidden="true"
            className="pointer-events-none absolute bg-mint/25 border border-plum/[0.22]"
            style={{
              width: '50%',
              left: side === 'left' ? `${-k * 0.22}cqw` : undefined,
              right: side === 'right' ? `${-k * 0.22}cqw` : undefined,
              bottom: `${-k * 0.18}cqw`,
              top: `${k * 0.06}cqw`,
              borderRadius: side === 'left' ? '0.9cqw 0 0 0.9cqw' : '0 0.9cqw 0.9cqw 0',
              transform: `translateZ(${-k * 0.38}cqw)`,
              backgroundImage: PAPER_EDGE_GRAIN,
              opacity: active ? 1 : 0,
              transition: 'opacity 320ms ease',
              zIndex: total - k,
            }}
          />
        );
      })}
    </>
  );
}

function PortraitPaperBlock() {
  const total = 10;
  return (
    <>
      {Array.from({ length: total }, (_, i) => {
        const k = i + 1;
        return (
          <span
            key={`p-${k}`}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-mint/25 border border-plum/[0.22]"
            style={{
              borderRadius: '0.9cqw',
              backgroundImage: PAPER_EDGE_GRAIN,
              transform: `translate3d(${k * 0.26}cqw, ${k * 0.22}cqw, ${-k * 0.36}cqw)`,
              zIndex: total - k,
            }}
          />
        );
      })}
    </>
  );
}

/**
 * Recursive nested strip for continuous bending paper leaf (zero gaps).
 * - Front face clips slice k of currentItem DetailsPageFace.
 * - Back face clips slice (S - 1 - k) of destItem PhotoPageFace (lands upright left-to-right).
 */
function CurvedStrip({
  k,
  total,
  baseRot,
  bendStep,
  frontShade,
  backShade,
  currentItem,
  destItem,
  location,
  folioNumber,
  portrait,
}) {
  const isRoot = k === 0;
  const frontLeftPct = -k * 100;
  const backLeftPct = -(total - 1 - k) * 100;
  const fullWidthPct = total * 100;

  return (
    <motion.div
      style={{
        position: 'absolute',
        top: 0,
        left: isRoot ? 0 : '100%',
        width: isRoot ? `${100 / total}%` : '100%',
        height: '100%',
        transformOrigin: 'left center',
        transformStyle: 'preserve-3d',
        rotateY: isRoot ? baseRot : bendStep,
        willChange: 'transform',
      }}
    >
      {/* Front face */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          overflow: 'hidden',
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: `${frontLeftPct}%`,
            width: `${fullWidthPct}%`,
            height: '100%',
          }}
        >
          {portrait ? (
            <div className="w-full h-full flex flex-col">
              <div className="h-[55%] shrink-0">
                <PhotoPageFace item={currentItem} eager portrait />
              </div>
              <div className="h-[45%] shrink-0">
                <DetailsPageFace item={currentItem} location={location} portrait />
              </div>
            </div>
          ) : (
            <DetailsPageFace item={currentItem} location={location} folioNumber={folioNumber} />
          )}
        </div>
        {/* Moving leaf lighting overlay (mint/0 <-> plum/20) */}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-plum"
          style={{ opacity: frontShade }}
        />
      </div>

      {/* Back face */}
      {!portrait && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            overflow: 'hidden',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: `${backLeftPct}%`,
              width: `${fullWidthPct}%`,
              height: '100%',
            }}
          >
            <PhotoPageFace item={destItem} eager />
          </div>
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-plum"
            style={{ opacity: backShade }}
          />
        </div>
      )}

      {/* Next nested strip */}
      {k < total - 1 && (
        <CurvedStrip
          k={k + 1}
          total={total}
          baseRot={baseRot}
          bendStep={bendStep}
          frontShade={frontShade}
          backShade={backShade}
          currentItem={currentItem}
          destItem={destItem}
          location={location}
          folioNumber={folioNumber}
          portrait={portrait}
        />
      )}
    </motion.div>
  );
}

/** Curved turning leaf driven by a single motion value (0 -> 1) + FPS check */
function TurningLeaf({
  strips,
  currentItem,
  destItem,
  location,
  folioNumber,
  portrait = false,
  onLowPerf,
}) {
  const progress = useMotionValue(0);

  const baseRot = useTransform(progress, (t) => -180 * easeInOutCubic(t));
  const bendStep = useTransform(progress, (t) => {
    const stepCount = Math.max(1, strips - 1);
    return (BOOK.BEND_DEG / stepCount) * Math.sin(Math.PI * t);
  });
  const frontShade = useTransform(progress, [0, 0.45, 0.55, 1], [0, 0.2, 0.2, 0]);
  const backShade = useTransform(progress, [0, 0.45, 0.55, 1], [0.2, 0.16, 0.04, 0]);

  // Moving sheared shadow cast onto the underlying page
  const shadowScaleX = useTransform(progress, (t) => 0.15 + 0.85 * Math.sin(Math.PI * t));
  const shadowOpacity = useTransform(progress, (t) => 0.14 * Math.sin(Math.PI * t));

  useEffect(() => {
    const controls = animate(progress, 1, {
      duration: BOOK.FLIP_MS / 1000,
      ease: 'linear',
    });

    // Measure frame deltas during turn to auto-halve strips on struggling devices
    let rafId;
    let lastTs = 0;
    let sum = 0;
    let frames = 0;
    const sample = (ts) => {
      if (lastTs > 0) {
        sum += ts - lastTs;
        frames += 1;
      }
      lastTs = ts;
      if (frames < 35) {
        rafId = requestAnimationFrame(sample);
      } else if (sum / frames > BOOK.LOW_FPS_FRAME_MS) {
        onLowPerf?.();
      }
    };
    rafId = requestAnimationFrame(sample);

    return () => {
      controls.stop();
      cancelAnimationFrame(rafId);
    };
  }, [progress, onLowPerf]);

  return (
    <>
      {/* Moving cast shadow on the page underneath */}
      {!portrait && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-plum z-[12]"
          style={{
            transformOrigin: 'left center',
            scaleX: shadowScaleX,
            opacity: shadowOpacity,
            skewY: -4,
            borderRadius: '0 0.9cqw 0.9cqw 0',
          }}
        />
      )}

      {/* Nested curved leaf */}
      <div
        className={`absolute inset-y-0 z-30 ${portrait ? 'inset-x-0 w-full' : 'right-0 w-1/2'}`}
        style={{ transformStyle: 'preserve-3d' }}
      >
        <CurvedStrip
          k={0}
          total={strips}
          baseRot={baseRot}
          bendStep={bendStep}
          frontShade={frontShade}
          backShade={backShade}
          currentItem={currentItem}
          destItem={destItem}
          location={location}
          folioNumber={folioNumber}
          portrait={portrait}
        />
      </div>
    </>
  );
}

/** 4 rapid reverse mini-flips sweeping left -> right when wrapping last -> first */
function RiffleLeaves() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 left-0 w-1/2 z-40"
      style={{ transformStyle: 'preserve-3d' }}
    >
      {Array.from({ length: BOOK.RIFFLE_COUNT }, (_, i) => (
        <motion.div
          key={`riffle-${i}`}
          initial={{ rotateY: 0 }}
          animate={{ rotateY: 180 }}
          transition={{
            duration: BOOK.RIFFLE_LEAF_MS / 1000,
            delay: (i * BOOK.RIFFLE_STAGGER_MS) / 1000,
            ease: 'easeInOut',
          }}
          className="absolute inset-0 bg-cream border border-plum/25"
          style={{
            transformOrigin: 'right center',
            borderRadius: '0.9cqw 0 0 0.9cqw',
            backfaceVisibility: 'visible',
            backgroundImage: PAGE_SHEEN_GRADIENT,
          }}
        />
      ))}
    </div>
  );
}

export default function ListingBook({ onParallax }) {
  const { listings, loading } = useListings();
  const { location } = useGeolocation();
  const prefersReduced = useReducedMotion();
  const bookRef = useRef(null);
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    setCanHover(mq.matches);
    const onChange = (e) => setCanHover(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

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
    isFlipping,
    isRiffling,
    isBusy,
    isHovered,
    isLowEnd,
    desktopStrips,
    mobileStrips,
    reportLowPerf,
    flipProps,
  } = useBookRotation(items, bookRef);

  const currentItem = items[index];
  const destItem = items[nextIndex];
  const useRichEffects = !prefersReduced && !isLowEnd;
  const enableParallax = useRichEffects && canHover;

  // Pointer parallax (±5deg) smoothed with Framer Motion useSpring
  const rawTiltX = useMotionValue(0);
  const rawTiltY = useMotionValue(0);
  const springTiltX = useSpring(rawTiltX, { stiffness: 150, damping: 24 });
  const springTiltY = useSpring(rawTiltY, { stiffness: 150, damping: 24 });
  const poseRotateX = useTransform(springTiltX, (v) => (prefersReduced ? 0 : 20 + v));
  const poseRotateY = useTransform(springTiltY, (v) => (prefersReduced ? 0 : v));

  const handlePointerMove = (e) => {
    if (!enableParallax || !bookRef.current) return;
    const rect = bookRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    rawTiltY.set(nx * 10); // ±5deg
    rawTiltX.set(-ny * 10); // ±5deg
    onParallax?.(nx, ny);
  };

  const handlePointerLeave = () => {
    rawTiltX.set(0);
    rawTiltY.set(0);
    onParallax?.(0, 0);
  };

  // Progress-tracking page block sheet counts (min 2 each, sum = 14)
  const leftSheets =
    items.length > 1
      ? Math.max(
          BOOK.MIN_VISIBLE_SHEETS,
          Math.min(
            BOOK.SHEET_LAYERS - BOOK.MIN_VISIBLE_SHEETS,
            Math.round((BOOK.SHEET_LAYERS * index) / (items.length - 1))
          )
        )
      : Math.floor(BOOK.SHEET_LAYERS / 2);
  const rightSheets = BOOK.SHEET_LAYERS - leftSheets;

  const folioBase = 11 + index;
  const nextFolioBase = 11 + nextIndex;

  // Loading skeleton reserving exact aspect ratio
  if (loading) {
    return (
      <div
        className="w-full max-w-[40rem] lg:max-w-none mx-auto lg:ml-auto"
        style={{ width: 'min(100%, calc((100svh - var(--header-h) - 4rem) * 1.5))' }}
      >
        <div className="hidden sm:block w-full aspect-[3/2] rounded-[18px] bg-mint/40 animate-shimmer" />
        <div className="sm:hidden w-full aspect-[3/4] rounded-[18px] bg-mint/40 animate-shimmer" />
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
      className="relative w-full max-w-[42rem] lg:max-w-none mx-auto lg:ml-auto overflow-visible"
      style={{
        width: 'min(100%, calc((100svh - var(--header-h) - 5.5rem) * 1.5))',
        padding: 'clamp(0.75rem, 2vw, 1.5rem) clamp(1.25rem, 3.5vw, 2.5rem) clamp(2.25rem, 4.5vw, 3.75rem)',
        containerType: 'inline-size',
        perspective: '2200px',
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      {...flipProps}
    >
      {/* ── DESKTOP / TABLET REALISTIC 3D OPEN BOOK (≥640px) ───────────── */}
      <motion.div
        className="hidden sm:block relative w-full aspect-[3/2]"
        style={{
          transformOrigin: '50% 90%',
          transformStyle: 'preserve-3d',
          rotateX: poseRotateX,
          rotateY: poseRotateY,
          rotateZ: prefersReduced ? 0 : -1.5,
          willChange: isBusy || isHovered ? 'transform' : 'auto',
          zIndex: 1,
        }}
      >
        {/* Layer 1: Soft table contact shadows (plum only; flat fallback on low-end/reduced) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[2%] bottom-[-5cqw] transition-transform duration-300"
          style={{
            height: '12cqw',
            transform: `translateZ(-9cqw) scale(${isHovered && useRichEffects ? 0.94 : 1})`,
            zIndex: 0,
          }}
        >
          {useRichEffects ? (
            <>
              <span
                className="block absolute inset-x-0 bottom-0 h-full rounded-full bg-plum/[0.22]"
                style={{ filter: 'blur(28px)' }}
              />
              <span
                className="block absolute inset-x-[8%] bottom-[1.2cqw] h-[6cqw] rounded-full bg-plum/30"
                style={{ filter: 'blur(10px)' }}
              />
            </>
          ) : (
            <span className="block w-full h-[6cqw] mx-auto rounded-full bg-plum/15 mt-[3cqw]" />
          )}
        </div>

        {/* Layer 2: Back cover board — lower plate (thickness + cloth texture) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bg-plum border-b border-mint/[0.45] overflow-hidden"
          style={{
            left: '-3.2cqw',
            right: '-3.2cqw',
            bottom: '-3.2cqw',
            top: '-1.6cqw',
            borderRadius: '2cqw',
            transform: 'translateZ(-6cqw)',
          }}
        >
          <span
            className="absolute inset-0"
            style={{ backgroundImage: CLOTH_NOISE_URI, opacity: 0.08 }}
          />
        </div>

        {/* Layer 2b: Back cover upper plate + Layer 3: Embossed rim & mint foil mark */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bg-plum border border-plum overflow-hidden"
          style={{
            left: '-3cqw',
            right: '-3cqw',
            bottom: '-2.7cqw',
            top: '-1.4cqw',
            borderRadius: '2cqw',
            borderBottomColor: 'rgb(var(--mint) / 0.45)',
            transform: 'translateZ(-4.2cqw)',
          }}
        >
          <span
            className="absolute inset-0"
            style={{ backgroundImage: CLOTH_NOISE_URI, opacity: 0.08 }}
          />
          {/* Embossed inner border frame */}
          <span
            className="absolute border border-mint/50"
            style={{ inset: '1cqw', borderRadius: '1.3cqw' }}
          />
          {/* Tiny mint foil mark at bottom-right */}
          <span
            className="absolute font-mono uppercase text-mint/70 leading-none"
            style={{
              right: '2.2cqw',
              bottom: '1.35cqw',
              fontSize: 'clamp(7px, 1.4cqw, 11px)',
              letterSpacing: '0.2em',
            }}
          >
            {BRAND.name}
          </span>
        </div>

        {/* Layer 4: Progress-tracking 14-sheet paper blocks */}
        <PaperBlock side="left" visibleCount={leftSheets} />
        <PaperBlock side="right" visibleCount={rightSheets} />

        {/* Layer 5: Center spine (2.2cqw) with ribbon channel + top/bottom headbands */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 bg-plum border-x border-mint/25 z-20"
          style={{
            width: '2.2cqw',
            transform: 'translateX(-50%) translateZ(-0.2cqw)',
          }}
        >
          <span
            className="block absolute top-0 inset-x-[0.2cqw] bg-mint/60"
            style={{ height: '0.8cqw', borderRadius: '0 0 0.2cqw 0.2cqw' }}
          />
          <span
            className="block absolute bottom-0 inset-x-[0.2cqw] bg-mint/60"
            style={{ height: '0.8cqw', borderRadius: '0.2cqw 0.2cqw 0 0' }}
          />
        </div>

        {/* Layer 6: Bookmark ribbon emerging from top of spine */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute bg-mint border border-plum/25 z-[35]"
          animate={
            useRichEffects
              ? { rotateZ: [-1.2, 1.2, -1.2] }
              : { rotateZ: 0 }
          }
          transition={
            useRichEffects
              ? { duration: 4, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 0 }
          }
          style={{
            width: '1.8cqw',
            height: '28cqw',
            left: '51.4cqw',
            bottom: '-6.5cqw',
            transformOrigin: '50% 0%',
            transform: 'translateZ(0.8cqw)',
            clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 82%, 0 100%)',
          }}
        />

        {/* Layer 7: Single clickable <Link> covering the resting open spread */}
        <Link
          to={`/listing/${currentItem.id}`}
          aria-label={`View listing: ${currentItem.title}, ${formatListingPrice(currentItem)}`}
          className={`group/book block relative w-full h-full rounded-[0.9cqw] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-plum cursor-pointer z-30 ${
            isBusy ? 'pointer-events-none' : ''
          }`}
          style={{ transformStyle: 'preserve-3d' }}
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
                <DetailsPageFace item={currentItem} location={location} folioNumber={folioBase} />
              </motion.div>
            </AnimatePresence>
          ) : (
            <div className="relative w-full h-full" style={{ transformStyle: 'preserve-3d' }}>
              {/* Static base left page — bowed +3.5deg */}
              <div
                className="absolute inset-y-0 left-0 w-1/2 z-[1] transition-transform duration-200 [transform:rotateY(3.5deg)] group-hover/book:[transform:rotateY(3.5deg)_translateZ(0.6cqw)]"
                style={{ transformOrigin: 'right center' }}
              >
                <PhotoPageFace item={currentItem} eager={index === 0} />
              </div>

              {/* Static base right page — bowed -3.5deg */}
              <div
                className="absolute inset-y-0 right-0 w-1/2 z-[1] transition-transform duration-200 [transform:rotateY(-3.5deg)] group-hover/book:[transform:rotateY(-3.5deg)_translateZ(0.6cqw)]"
                style={{ transformOrigin: 'left center' }}
              >
                <DetailsPageFace
                  item={isFlipping ? destItem : currentItem}
                  location={location}
                  folioNumber={isFlipping ? nextFolioBase : folioBase}
                />
              </div>

              {/* Layer 8: Multi-strip curved turning leaf (mounted ONLY while flipping) */}
              {isFlipping && (
                <TurningLeaf
                  key={`leaf-${index}-${nextIndex}`}
                  strips={desktopStrips}
                  currentItem={currentItem}
                  destItem={destItem}
                  location={location}
                  folioNumber={folioBase}
                  onLowPerf={reportLowPerf}
                />
              )}

              {/* Rapid reverse riffle-back when wrapping last -> first */}
              {isRiffling && <RiffleLeaves key="riffle-back" />}
            </div>
          )}
        </Link>
      </motion.div>

      {/* ── MOBILE SINGLE PORTRAIT PAGE (<640px) ───────────────────────── */}
      <div
        className="sm:hidden relative w-full aspect-[3/4]"
        style={{ perspective: '1600px', transformStyle: 'preserve-3d' }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bg-plum border-b border-mint/[0.45] overflow-hidden"
          style={{
            left: '-2.2cqw',
            right: '-3cqw',
            bottom: '-3cqw',
            top: '-1.5cqw',
            borderRadius: '16px',
            transform: 'translateZ(-4.2cqw)',
          }}
        >
          <span
            className="absolute inset-0"
            style={{ backgroundImage: CLOTH_NOISE_URI, opacity: 0.08 }}
          />
        </div>

        <PortraitPaperBlock />

        <Link
          to={`/listing/${currentItem.id}`}
          aria-label={`View listing: ${currentItem.title}, ${formatListingPrice(currentItem)}`}
          className={`group/book block relative w-full h-full z-20 cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum ${
            isBusy ? 'pointer-events-none' : ''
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
                className="w-full h-full flex flex-col rounded-[0.9cqw] overflow-hidden"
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
              <div className="absolute inset-0 flex flex-col rounded-[0.9cqw] overflow-hidden z-[1]">
                <div className="h-[55%] shrink-0">
                  <PhotoPageFace
                    item={isFlipping ? destItem : currentItem}
                    eager={!isFlipping && index === 0}
                    portrait
                  />
                </div>
                <div className="h-[45%] shrink-0">
                  <DetailsPageFace
                    item={isFlipping ? destItem : currentItem}
                    location={location}
                    portrait
                  />
                </div>
              </div>

              {isFlipping && (
                <TurningLeaf
                  key={`mob-leaf-${index}-${nextIndex}`}
                  strips={mobileStrips}
                  currentItem={currentItem}
                  destItem={destItem}
                  location={location}
                  portrait
                  onLowPerf={reportLowPerf}
                />
              )}
            </div>
          )}
        </Link>
      </div>
    </div>
  );
}
