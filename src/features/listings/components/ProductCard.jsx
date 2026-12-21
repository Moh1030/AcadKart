import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  MapPin,
  Clock,
  BadgeCheck,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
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
import { useWishlist } from '@/features/listings/hooks/useWishlist';
import { formatListingPrice, formatPrice, formatTimeAgo } from '@/utils/format';
import { haversineKm, formatDistance } from '@/utils/geo';
import { useGeolocation } from '@/hooks/useGeolocation';
import ClickSpark from '@/components/reactbits/ClickSpark/ClickSpark';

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

function SlideImage({ src, alt, category, title, isSold }) {
  const [failed, setFailed] = useState(false);
  const [isCutout, setIsCutout] = useState(false);

  useEffect(() => {
    setFailed(false);
    setIsCutout(false);
    if (typeof src !== 'string' || !/^https?:\/\//.test(src)) return undefined;

    let cancelled = false;
    const probe = new Image();
    probe.crossOrigin = 'anonymous';
    probe.onload = () => {
      if (cancelled) return;
      try {
        const size = 24;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;
        ctx.drawImage(probe, 0, 0, size, size);
        const corners = [
          ctx.getImageData(0, 0, 1, 1).data[3],
          ctx.getImageData(size - 1, 0, 1, 1).data[3],
          ctx.getImageData(0, size - 1, 1, 1).data[3],
          ctx.getImageData(size - 1, size - 1, 1, 1).data[3],
        ];
        if (corners.some((alpha) => alpha < 245)) {
          setIsCutout(true);
        }
      } catch {
        // Ignore CORS-tainted canvas; render as normal photo
      }
    };
    probe.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

  const validSrc = typeof src === 'string' && /^https?:\/\//.test(src) && !failed;
  const Icon = ICON_FOR_CATEGORY[category] || Package;

  if (!validSrc) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-4 text-center text-plum/75">
        <Icon className="w-7 h-7 shrink-0" strokeWidth={1.75} />
        {title && (
          <span className="font-mono text-[11px] font-medium leading-snug text-plum line-clamp-2 max-w-[18ch]">
            {title}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`max-w-full max-h-full w-auto h-auto object-contain block transition-transform duration-300 group-hover:scale-[1.03] ${
        isSold ? 'opacity-45' : ''
      } ${isCutout ? '' : 'rounded-[6px]'}`}
      style={
        isCutout
          ? { filter: 'drop-shadow(0 6px 10px rgb(var(--plum) / 0.2))' }
          : { boxShadow: '0 3px 10px -2px rgb(var(--plum) / 0.14)' }
      }
    />
  );
}

export default function ProductCard({ listing }) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { location } = useGeolocation();
  const wished = isInWishlist(listing.id);
  const distance = haversineKm(location, listing.location);
  const isSold = listing.status === 'sold';
  const isRent = listing.listingType === 'rent';

  const images = Array.isArray(listing.images) && listing.images.length > 0
    ? listing.images
    : typeof listing.images === 'string' && listing.images
      ? [listing.images]
      : [''];
  const hasMultiple = images.length > 1;

  const scrollerRef = useRef(null);
  const [slideIndex, setSlideIndex] = useState(0);

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el || !el.clientWidth) return;
    const next = Math.round(el.scrollLeft / el.clientWidth);
    if (next !== slideIndex) {
      setSlideIndex(Math.max(0, Math.min(images.length - 1, next)));
    }
  };

  const goToSlide = (idx) => {
    const el = scrollerRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(images.length - 1, idx));
    el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
    setSlideIndex(clamped);
  };

  const href = `/listing/${listing.id}`;

  return (
    <article className="card card-hover flex flex-col h-full p-4 gap-2 text-left group">
      {/* 1. Category eyebrow */}
      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-plum/70 truncate leading-none">
        {listing.category || 'Campus'}
      </p>

      {/* 2. Inner warm off-white image panel with scroll-snap carousel */}
      <div className="relative aspect-[4/3] rounded-[10px] bg-[#FFFDF9] border border-plum/15 overflow-hidden">
        <div
          ref={scrollerRef}
          onScroll={hasMultiple ? handleScroll : undefined}
          className="flex w-full h-full overflow-x-auto snap-x snap-mandatory no-scrollbar"
        >
          {images.map((src, idx) => (
            <Link
              key={`${listing.id}-img-${idx}`}
              to={href}
              aria-label={`View ${listing.title}`}
              className="w-full h-full shrink-0 snap-center flex items-center justify-center p-4"
            >
              <SlideImage
                src={src}
                alt={idx === 0 ? listing.title : `${listing.title} photo ${idx + 1}`}
                category={listing.category}
                title={listing.title}
                isSold={isSold}
              />
            </Link>
          ))}
        </div>

        {/* Desktop hover arrows (outside links) */}
        {hasMultiple && (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              disabled={slideIndex === 0}
              onClick={() => goToSlide(slideIndex - 1)}
              className="hidden md:flex items-center justify-center w-7 h-7 rounded-full bg-cream border border-plum/25 text-plum absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity disabled:opacity-0 z-10"
            >
              <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              disabled={slideIndex === images.length - 1}
              onClick={() => goToSlide(slideIndex + 1)}
              className="hidden md:flex items-center justify-center w-7 h-7 rounded-full bg-cream border border-plum/25 text-plum absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity disabled:opacity-0 z-10"
            >
              <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          </>
        )}

        {/* For rent tag */}
        {isRent && !isSold && (
          <span className="pointer-events-none absolute top-2 left-2 px-2 py-0.5 rounded-full bg-plum text-cream font-mono text-[10px] font-medium uppercase tracking-wider z-10">
            For rent
          </span>
        )}

        {/* SOLD / Rented out stamp */}
        {isSold && (
          <div className="pointer-events-none absolute inset-0 bg-plum/20 flex items-center justify-center z-10">
            <span className="stamp-sold">{isRent ? 'Rented out' : 'SOLD'}</span>
          </div>
        )}
      </div>

      {/* 3. Carousel dots (only when multiple photos) */}
      {hasMultiple && (
        <div className="flex items-center justify-center gap-1 pt-1" role="tablist" aria-label="Listing photos">
          {images.map((_, idx) => (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={idx === slideIndex}
              aria-label={`Photo ${idx + 1} of ${images.length}`}
              onClick={() => goToSlide(idx)}
              className={`h-1.5 rounded-full transition-all ${
                idx === slideIndex ? 'w-4 bg-plum' : 'w-1.5 bg-plum/25 hover:bg-plum/50'
              }`}
            />
          ))}
        </div>
      )}

      {/* 4. Title + price group (tight 4px internal gap) */}
      <Link to={href} className="flex flex-col gap-1 pt-2 min-w-0">
        <h3 className="font-sans text-[14px] font-medium text-plum leading-snug line-clamp-2 min-h-[2.45rem]">
          {listing.title}
        </h3>
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="font-mono text-[17px] font-semibold text-plum tabular-nums leading-tight">
            {formatListingPrice(listing)}
          </span>
          {!isRent && listing.originalPrice && listing.originalPrice > listing.price && (
            <span className="font-mono text-[12px] text-plum/55 line-through tabular-nums">
              {formatPrice(listing.originalPrice)}
            </span>
          )}
        </div>
      </Link>

      {/* 5. Quiet meta line: verified, distance, time */}
      <div className="flex items-center gap-2 font-mono text-[11px] text-plum/70 pt-2">
        {listing.sellerVerified && (
          <BadgeCheck
            className="w-3.5 h-3.5 text-plum shrink-0"
            strokeWidth={1.75}
            aria-label="Verified student"
            title="Verified student"
          />
        )}
        <span className="inline-flex items-center gap-1 truncate min-w-0">
          <MapPin className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
          <span className="truncate">{formatDistance(distance)}</span>
        </span>
        <span className="inline-flex items-center gap-1 ml-auto shrink-0">
          <Clock className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
          <span>{formatTimeAgo(listing.createdAt)}</span>
        </span>
      </div>

      {/* 6. Action row: View item CTA + wishlist heart (same height, same baseline) */}
      <div className="flex items-center gap-2 mt-auto pt-2">
        <Link
          to={href}
          className="flex-1 h-10 rounded-full bg-plum text-cream border border-plum font-sans text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-mint hover:text-plum transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum"
        >
          <span>View item</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
        </Link>
        <ClickSpark sparkColor="rgb(var(--plum))">
          <button
            type="button"
            aria-label={wished ? `Remove ${listing.title} from wishlist` : `Save ${listing.title} to wishlist`}
            aria-pressed={wished}
            onClick={() => toggleWishlist(listing.id)}
            className={`w-10 h-10 shrink-0 rounded-full border inline-flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum ${
              wished
                ? 'bg-plum text-cream border-plum'
                : 'bg-transparent text-plum border-plum/30 hover:bg-mint/40'
            }`}
          >
            <Heart className={`w-4 h-4 ${wished ? 'fill-cream' : ''}`} strokeWidth={1.75} />
          </button>
        </ClickSpark>
      </div>
    </article>
  );
}
