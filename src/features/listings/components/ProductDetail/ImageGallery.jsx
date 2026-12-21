import { useEffect, useRef, useState, useCallback } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  X,
  ZoomIn,
  BookOpen,
  Laptop,
  Armchair,
  Bike,
  Shirt,
  FlaskConical,
  Music,
  Dumbbell,
  Package,
} from 'lucide-react';
import { getOptimizedImageUrl } from '@/config/cloudinary';

const ICON_FOR_CATEGORY = {
  Textbooks: BookOpen,
  Electronics: Laptop,
  Furniture: Armchair,
  Cycles: Bike,
  Bicycles: Bike,
  Clothing: Shirt,
  'Lab Gear': FlaskConical,
  Music: Music,
  Sports: Dumbbell,
};

function padTwo(n) {
  return String(n).padStart(2, '0');
}

function buildSrcSet(url) {
  if (!url || !/^https?:\/\//.test(url)) return undefined;
  const w600 = getOptimizedImageUrl(url, { width: 600 });
  const w900 = getOptimizedImageUrl(url, { width: 900 });
  const w1200 = getOptimizedImageUrl(url, { width: 1200 });
  if (w600 === url && w900 === url && w1200 === url) return undefined;
  return `${w600} 600w, ${w900} 900w, ${w1200} 1200w`;
}

function FallbackTile({ category, title, compact = false }) {
  const Icon = ICON_FOR_CATEGORY[category] || Package;
  return (
    <div className="w-full h-full bg-mint flex flex-col items-center justify-center gap-3 p-6 text-center text-plum">
      <Icon className={compact ? 'w-6 h-6 shrink-0' : 'w-10 h-10 shrink-0'} strokeWidth={1.5} />
      {!compact && title && (
        <span className="font-mono text-xs uppercase tracking-[0.08em] text-plum/85 line-clamp-2 max-w-[24ch]">
          {title}
        </span>
      )}
    </div>
  );
}

function PhotoFrameImage({
  src,
  alt,
  category,
  title,
  isSold,
  isFirst,
  onClick,
  canZoom,
  reducedMotion,
  className = '',
}) {
  const [failed, setFailed] = useState(false);
  const [fitContain, setFitContain] = useState(false);
  const [zooming, setZooming] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  useEffect(() => {
    setFailed(false);
    setFitContain(false);
  }, [src]);

  const valid = typeof src === 'string' && /^https?:\/\//.test(src) && !failed;
  const optimized = valid ? getOptimizedImageUrl(src, { width: 1200 }) : '';
  const srcSet = valid ? buildSrcSet(src) : undefined;

  const handleLoad = (e) => {
    const img = e.currentTarget;
    if (!img.naturalWidth || !img.naturalHeight) return;
    const ratio = img.naturalWidth / img.naturalHeight;
    setFitContain(ratio < 0.7 || ratio > 1.4);
  };

  const handlePointerMove = (e) => {
    if (!canZoom || reducedMotion || !valid) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setOrigin({ x, y });
  };

  if (!valid) {
    return <FallbackTile category={category} title={title} />;
  }

  return (
    <div
      className={`w-full h-full bg-mint overflow-hidden relative ${className}`}
      onMouseEnter={() => {
        if (canZoom && !reducedMotion) setZooming(true);
      }}
      onMouseMove={handlePointerMove}
      onMouseLeave={() => setZooming(false)}
      onClick={onClick}
    >
      <img
        src={optimized}
        srcSet={srcSet}
        sizes="(min-width: 1024px) 50vw, 100vw"
        alt={alt}
        loading={isFirst ? 'eager' : 'lazy'}
        decoding={isFirst ? 'sync' : 'async'}
        {...(isFirst ? { fetchpriority: 'high' } : {})}
        onLoad={handleLoad}
        onError={() => setFailed(true)}
        className={`w-full h-full block transition-transform duration-200 ${
          fitContain ? 'object-contain p-3' : 'object-cover'
        } ${isSold ? 'grayscale-[0.6] opacity-80' : ''}`}
        style={
          zooming && canZoom && !reducedMotion
            ? {
                transform: 'scale(2)',
                transformOrigin: `${origin.x}% ${origin.y}%`,
              }
            : undefined
        }
      />
    </div>
  );
}

/**
 * Framed-print ImageGallery for /listing/:id ("Museum Placard").
 * - Desktop: sticky-ready framed print with vertical left thumbnails (>=1280px),
 *   pointer-follow 2x hover zoom (hover: hover only), keyboard navigation, and lightbox.
 * - Mobile: swipeable scroll-snap gallery with counter pill and tap-to-open lightbox.
 */
export default function ImageGallery({
  images = [],
  activeImage = 0,
  setActiveImage,
  isSold = false,
  listing,
  onLightboxChange,
}) {
  const safeImages = Array.isArray(images) ? images.filter(Boolean) : [];
  const hasImages = safeImages.length > 0;
  const hasMultiple = safeImages.length > 1;
  const currentIdx = hasImages ? Math.min(Math.max(activeImage, 0), safeImages.length - 1) : 0;
  const isRent = listing?.listingType === 'rent';

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [canHover, setCanHover] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [thumbFailed, setThumbFailed] = useState({});
  const [lightboxFailed, setLightboxFailed] = useState(false);

  const mobileScrollerRef = useRef(null);
  const triggerRef = useRef(null);
  const lightboxRef = useRef(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const hoverMq = window.matchMedia('(hover: hover)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setCanHover(hoverMq.matches);
      setReducedMotion(motionMq.matches);
    };
    sync();
    hoverMq.addEventListener?.('change', sync);
    motionMq.addEventListener?.('change', sync);
    return () => {
      hoverMq.removeEventListener?.('change', sync);
      motionMq.removeEventListener?.('change', sync);
    };
  }, []);

  useEffect(() => {
    setLightboxFailed(false);
  }, [currentIdx, lightboxOpen]);

  // Preload next image on interaction
  const preloadImage = useCallback(
    (idx) => {
      if (!hasMultiple) return;
      const target = safeImages[(idx + safeImages.length) % safeImages.length];
      if (target && /^https?:\/\//.test(target)) {
        const pre = new Image();
        pre.src = getOptimizedImageUrl(target, { width: 1200 });
      }
    },
    [hasMultiple, safeImages]
  );

  const goTo = useCallback(
    (idx) => {
      if (!hasMultiple) return;
      const next = (idx + safeImages.length) % safeImages.length;
      setActiveImage(next);
      preloadImage(next + 1);
      const scroller = mobileScrollerRef.current;
      if (scroller && scroller.clientWidth) {
        scroller.scrollTo({
          left: next * scroller.clientWidth,
          behavior: reducedMotion ? 'auto' : 'smooth',
        });
      }
    },
    [hasMultiple, safeImages.length, setActiveImage, preloadImage, reducedMotion]
  );

  const openLightbox = (e) => {
    if (!hasImages) return;
    triggerRef.current = e?.currentTarget || document.activeElement;
    setLightboxOpen(true);
    onLightboxChange?.(true);
    preloadImage(currentIdx + 1);
  };

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
    onLightboxChange?.(false);
    const trigger = triggerRef.current;
    if (trigger && typeof trigger.focus === 'function') {
      requestAnimationFrame(() => trigger.focus());
    }
  }, [onLightboxChange]);

  // Lightbox body scroll lock, keyboard nav, and focus trap
  useEffect(() => {
    if (!lightboxOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => closeBtnRef.current?.focus());

    const handleKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === 'ArrowRight' && hasMultiple) {
        e.preventDefault();
        goTo(currentIdx + 1);
      } else if (e.key === 'ArrowLeft' && hasMultiple) {
        e.preventDefault();
        goTo(currentIdx - 1);
      } else if (e.key === 'Tab' && lightboxRef.current) {
        const focusable = lightboxRef.current.querySelectorAll(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [lightboxOpen, closeLightbox, hasMultiple, goTo, currentIdx]);

  // Sync activeImage when mobile user swipes
  const handleMobileScroll = () => {
    const el = mobileScrollerRef.current;
    if (!el || !el.clientWidth || !hasMultiple) return;
    const next = Math.round(el.scrollLeft / el.clientWidth);
    if (next !== currentIdx && next >= 0 && next < safeImages.length) {
      setActiveImage(next);
      preloadImage(next + 1);
    }
  };

  const handleFrameKeyDown = (e) => {
    if (!hasMultiple) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(currentIdx + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(currentIdx - 1);
    }
  };

  return (
    <div className="flex flex-col xl:flex-row gap-3 lg:gap-4 items-start w-full">
      {/* Thumbnails: vertical 64px strip on LEFT at >=1280px, horizontal row under frame below */}
      {hasMultiple && (
        <div
          aria-label="Listing thumbnails"
          className="order-2 xl:order-1 flex xl:flex-col gap-2.5 overflow-x-auto xl:overflow-x-visible xl:overflow-y-auto snap-x snap-mandatory xl:snap-none no-scrollbar w-full xl:w-16 shrink-0 pb-1 xl:pb-0"
        >
          {safeImages.map((img, i) => {
            const active = i === currentIdx;
            const thumbSrc = getOptimizedImageUrl(img, { width: 160 });
            return (
              <button
                key={`${img}-${i}`}
                type="button"
                aria-label={`Show photo ${i + 1} of ${safeImages.length}`}
                aria-current={active ? 'true' : undefined}
                onClick={() => goTo(i)}
                className={`w-16 h-16 rounded-[10px] overflow-hidden shrink-0 snap-start bg-mint transition-colors cursor-pointer ${
                  active ? 'border-2 border-plum' : 'border border-plum/25 hover:border-plum/60'
                }`}
              >
                {thumbFailed[i] ? (
                  <FallbackTile category={listing?.category} title={listing?.title} compact />
                ) : (
                  <img
                    src={thumbSrc}
                    alt={`${listing?.title || 'Item'} thumbnail ${i + 1}`}
                    loading="lazy"
                    onError={() => setThumbFailed((prev) => ({ ...prev, [i]: true }))}
                    className={`w-full h-full object-cover ${isSold ? 'grayscale-[0.6] opacity-80' : ''}`}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Framed print */}
      <div
        className="order-1 xl:order-2 flex-1 min-w-0 w-full"
        onKeyDown={handleFrameKeyDown}
      >
        <div
          className="border border-plum rounded-[18px] bg-mint/35 p-[clamp(0.5rem,1.2vw,1rem)] w-full mx-auto lg:mx-0"
          style={{
            maxWidth: 'min(100%, 100%)',
          }}
        >
          {/* Desktop frame (single photo with pointer-follow zoom) */}
          <div className="hidden lg:block w-full">
            <div
              className="relative mx-auto rounded-[10px] border border-plum/25 bg-mint overflow-hidden aspect-[4/5]"
              style={{
                maxHeight: 'calc(100svh - var(--header-h) - 6.75rem)',
                maxWidth: 'calc((100svh - var(--header-h) - 6.75rem) * 0.8)',
              }}
            >
              {hasImages ? (
                <button
                  type="button"
                  onClick={openLightbox}
                  aria-label={`Open ${listing?.title || 'listing'} photo ${currentIdx + 1} in fullscreen`}
                  className="w-full h-full block cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum"
                >
                  <PhotoFrameImage
                    src={safeImages[currentIdx]}
                    alt={`${listing?.title || 'Item'} — photo ${currentIdx + 1} of ${safeImages.length}`}
                    category={listing?.category}
                    title={listing?.title}
                    isSold={isSold}
                    isFirst={currentIdx === 0}
                    canZoom={canHover && !isSold}
                    reducedMotion={reducedMotion}
                  />
                </button>
              ) : (
                <FallbackTile category={listing?.category} title={listing?.title} />
              )}

              {isSold && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <span
                    className="inline-block px-4 py-1.5 rounded-[8px] bg-mint text-plum border-2 border-plum font-mono text-sm font-semibold uppercase tracking-[0.16em]"
                    style={{ transform: 'rotate(-8deg)' }}
                  >
                    {isRent ? 'RENTED OUT' : 'SOLD'}
                  </span>
                </div>
              )}

              {hasImages && canHover && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 right-3 w-8 h-8 rounded-full bg-cream border border-plum/25 text-plum flex items-center justify-center opacity-80"
                >
                  <ZoomIn className="w-4 h-4" strokeWidth={1.75} />
                </span>
              )}
            </div>
          </div>

          {/* Mobile swipeable scroll-snap gallery (<1024px) */}
          <div className="lg:hidden relative rounded-[10px] border border-plum/25 bg-mint overflow-hidden aspect-square">
            {hasImages ? (
              <div
                ref={mobileScrollerRef}
                onScroll={hasMultiple ? handleMobileScroll : undefined}
                className="flex w-full h-full overflow-x-auto snap-x snap-mandatory no-scrollbar"
              >
                {safeImages.map((img, i) => (
                  <button
                    key={`${img}-m-${i}`}
                    type="button"
                    onClick={openLightbox}
                    aria-label={`View ${listing?.title || 'item'} photo ${i + 1} fullscreen`}
                    className="w-full h-full shrink-0 snap-center block"
                  >
                    <PhotoFrameImage
                      src={img}
                      alt={`${listing?.title || 'Item'} — photo ${i + 1} of ${safeImages.length}`}
                      category={listing?.category}
                      title={listing?.title}
                      isSold={isSold}
                      isFirst={i === 0}
                      canZoom={false}
                      reducedMotion={reducedMotion}
                    />
                  </button>
                ))}
              </div>
            ) : (
              <FallbackTile category={listing?.category} title={listing?.title} />
            )}

            {isSold && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span
                  className="inline-block px-4 py-1.5 rounded-[8px] bg-mint text-plum border-2 border-plum font-mono text-sm font-semibold uppercase tracking-[0.16em]"
                  style={{ transform: 'rotate(-8deg)' }}
                >
                  {isRent ? 'RENTED OUT' : 'SOLD'}
                </span>
              </div>
            )}
          </div>

          {/* Bottom bar inside the mat: counter bottom-left + 36px prev/next buttons */}
          <div className="flex items-center justify-between gap-3 pt-2.5 px-0.5">
            <span className="font-mono text-[12px] tracking-[0.08em] text-plum tabular-nums">
              {hasImages ? `${padTwo(currentIdx + 1)} / ${padTwo(safeImages.length)}` : '00 / 00'}
            </span>

            {hasMultiple && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => goTo(currentIdx - 1)}
                  aria-label="Previous photo"
                  className="w-9 h-9 rounded-full border border-plum/25 bg-transparent text-plum hover:bg-mint transition-colors flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onClick={() => goTo(currentIdx + 1)}
                  aria-label="Next photo"
                  className="w-9 h-9 rounded-full border border-plum/25 bg-transparent text-plum hover:bg-mint transition-colors flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxOpen && hasImages && (
        <div
          ref={lightboxRef}
          role="dialog"
          aria-modal="true"
          aria-label={`${listing?.title || 'Listing'} photo viewer`}
          className="fixed inset-0 z-[70] bg-plum/[0.94] flex flex-col justify-between p-4 sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeLightbox();
          }}
        >
          {/* Top bar */}
          <div className="flex items-center justify-between gap-4 text-cream">
            <span className="font-mono text-xs tracking-[0.12em] tabular-nums">
              {padTwo(currentIdx + 1)} / {padTwo(safeImages.length)}
            </span>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={closeLightbox}
              aria-label="Close photo viewer"
              className="w-11 h-11 rounded-full border border-cream/35 text-cream hover:bg-cream/15 transition-colors flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={1.75} />
            </button>
          </div>

          {/* Center image on mint mat */}
          <div
            className="flex-1 min-h-0 flex items-center justify-center gap-3 sm:gap-6 py-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeLightbox();
            }}
          >
            {hasMultiple && (
              <button
                type="button"
                onClick={() => goTo(currentIdx - 1)}
                aria-label="Previous photo"
                className="hidden sm:flex w-11 h-11 rounded-full border border-cream/35 text-cream hover:bg-cream/15 transition-colors items-center justify-center shrink-0 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" strokeWidth={1.75} />
              </button>
            )}

            <div
              className="bg-mint rounded-[14px] p-2 sm:p-3 border border-cream/30 max-w-full max-h-full flex items-center justify-center overflow-hidden"
              style={{ touchAction: 'pinch-zoom' }}
            >
              {lightboxFailed ? (
                <div className="w-72 h-72 sm:w-96 sm:h-96">
                  <FallbackTile category={listing?.category} title={listing?.title} />
                </div>
              ) : (
                <img
                  src={getOptimizedImageUrl(safeImages[currentIdx], { width: 1200 })}
                  srcSet={buildSrcSet(safeImages[currentIdx])}
                  sizes="90vw"
                  alt={`${listing?.title || 'Item'} — photo ${currentIdx + 1} of ${safeImages.length}`}
                  onError={() => setLightboxFailed(true)}
                  className={`max-h-[75svh] max-w-[82vw] object-contain rounded-[8px] block ${
                    isSold ? 'grayscale-[0.6] opacity-80' : ''
                  }`}
                />
              )}
            </div>

            {hasMultiple && (
              <button
                type="button"
                onClick={() => goTo(currentIdx + 1)}
                aria-label="Next photo"
                className="hidden sm:flex w-11 h-11 rounded-full border border-cream/35 text-cream hover:bg-cream/15 transition-colors items-center justify-center shrink-0 cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" strokeWidth={1.75} />
              </button>
            )}
          </div>

          {/* Mobile prev/next controls */}
          {hasMultiple ? (
            <div className="flex sm:hidden items-center justify-center gap-4 pb-2">
              <button
                type="button"
                onClick={() => goTo(currentIdx - 1)}
                aria-label="Previous photo"
                className="w-11 h-11 rounded-full border border-cream/35 text-cream hover:bg-cream/15 transition-colors flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => goTo(currentIdx + 1)}
                aria-label="Next photo"
                className="w-11 h-11 rounded-full border border-cream/35 text-cream hover:bg-cream/15 transition-colors flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" strokeWidth={1.75} />
              </button>
            </div>
          ) : (
            <div className="h-2" aria-hidden="true" />
          )}
        </div>
      )}
    </div>
  );
}
