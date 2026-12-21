import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Heart, Share2, MapPin, ArrowRight } from 'lucide-react';
import { formatListingPrice, formatPrice, formatTimeAgo, formatDate } from '@/utils/format';
import { useToast } from '@/hooks/useToast';
import ClickSpark from '@/components/reactbits/ClickSpark/ClickSpark';
import { BRAND } from '@/config/brand';

const CONDITION_LEVELS = {
  new: { label: 'New', score: 5 },
  'like new': { label: 'Like new', score: 4 },
  'like-new': { label: 'Like new', score: 4 },
  good: { label: 'Good', score: 3 },
  fair: { label: 'Fair', score: 2 },
  poor: { label: 'Poor', score: 1 },
};

function getConditionInfo(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const key = raw.trim().toLowerCase();
  if (CONDITION_LEVELS[key]) return CONDITION_LEVELS[key];
  return { label: raw.trim(), score: 3 };
}

function formatPickupArea(listing) {
  const loc = listing?.location;
  if (!loc) return '';
  if (typeof loc === 'string') return loc.trim();
  const area = typeof loc.area === 'string' ? loc.area.trim() : '';
  const city = typeof loc.city === 'string' ? loc.city.trim() : '';
  if (area && city && area.toLowerCase() === city.toLowerCase()) return area;
  return [area, city].filter(Boolean).join(', ');
}

function formatApproxDistance(km) {
  if (km === null || km === undefined || !Number.isFinite(km) || km < 0) return '';
  if (km < 1) return `≈ ${Math.round(km * 1000)} m from you`;
  if (km < 10) return `≈ ${km.toFixed(1)} km from you`;
  return `≈ ${Math.round(km)} km from you`;
}

/**
 * Right-column "Museum Placard" exhibit label for /listing/:id.
 */
export default function ProductInfo({ listing, wished, toggleWishlist, distance }) {
  const { showToast } = useToast();
  const reducedMotion = useReducedMotion();
  const [expanded, setExpanded] = useState(false);

  const isRent = listing.listingType === 'rent';
  const catalogCode = String(listing.id || '').slice(0, 6).toUpperCase();
  const hasPriceDrop = !isRent && typeof listing.originalPrice === 'number' && listing.originalPrice > listing.price;
  const dropAmount = hasPriceDrop ? listing.originalPrice - listing.price : 0;
  const condition = getConditionInfo(listing.condition);
  const pickupArea = formatPickupArea(listing);
  const distanceLabel = formatApproxDistance(distance);
  const isTextbook = String(listing.category || '').toLowerCase() === 'textbooks';
  const desc = typeof listing.description === 'string' ? listing.description.trim() : '';
  const isLongDesc = desc.length > 280 || desc.split('\n').length > 5;

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareData = {
      title: listing.title,
      text: `${listing.title} — ${formatListingPrice(listing)} on ${BRAND.name}`,
      url: shareUrl,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        showToast('Link copied', 'success');
      } else {
        showToast('Copy this link from your address bar.', 'info');
      }
    } catch (err) {
      if (err?.name !== 'AbortError') {
        showToast("Couldn't share link — try copying the URL.", 'error');
      }
    }
  };

  const specRows = [
    { label: 'Category', value: listing.category || '' },
    { label: 'Type', value: isRent ? 'For rent' : 'For sale' },
    listing.createdAt
      ? {
          label: 'Posted',
          value: formatTimeAgo(listing.createdAt),
          title: formatDate(listing.createdAt),
        }
      : null,
    pickupArea ? { label: 'Pickup area', value: pickupArea } : null,
    distanceLabel ? { label: 'Distance', value: distanceLabel } : null,
    { label: 'Views', value: String(listing.views || 0) },
    isTextbook && listing.branch ? { label: 'Branch', value: listing.branch } : null,
    isTextbook && listing.semester ? { label: 'Semester', value: listing.semester } : null,
  ].filter((row) => row && row.value);

  return (
    <div className="divide-y divide-plum/15 text-left">
      {/* 1–3. Catalogue line, Title, Price row */}
      <div className="pb-[var(--space-5)] space-y-4">
        <div className="flex items-center justify-between gap-3">
          <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-plum/60 min-w-0 truncate">
            {catalogCode ? `NO. ${catalogCode}` : 'NO. —'} · {listing.category || 'Campus'}
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              aria-label="Share listing"
              onClick={handleShare}
              className="w-11 h-11 rounded-full border border-plum/25 bg-transparent text-plum hover:bg-mint/50 transition-colors flex items-center justify-center cursor-pointer"
            >
              <Share2 className="w-[18px] h-[18px]" strokeWidth={1.75} />
            </button>
            <ClickSpark sparkColor="rgb(var(--plum))">
              <button
                type="button"
                aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
                aria-pressed={wished}
                onClick={() => toggleWishlist(listing.id)}
                className={`w-11 h-11 rounded-full border transition-colors flex items-center justify-center cursor-pointer ${
                  wished
                    ? 'bg-plum border-plum text-cream'
                    : 'bg-transparent border-plum/25 text-plum hover:bg-mint/50'
                }`}
              >
                <Heart className={`w-[18px] h-[18px] ${wished ? 'fill-cream' : ''}`} strokeWidth={1.75} />
              </button>
            </ClickSpark>
          </div>
        </div>

        <h1 className="font-sans font-semibold text-plum text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.1] tracking-[-0.03em] line-clamp-3">
          {listing.title}
        </h1>

        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2 pt-1">
          <span className="font-mono font-medium text-plum text-[clamp(1.75rem,3vw,2.5rem)] leading-none tabular-nums tracking-[-0.02em]">
            {formatListingPrice(listing)}
          </span>
          {hasPriceDrop && (
            <>
              <span className="font-mono text-base text-plum/50 line-through tabular-nums">
                {formatPrice(listing.originalPrice)}
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-plum text-cream font-mono text-[11px] font-medium tracking-[0.04em]">
                Price dropped {formatPrice(dropAmount)}
              </span>
            </>
          )}
          {isRent && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-mint text-plum border border-plum/25 font-mono text-[11px] font-medium uppercase tracking-[0.06em]">
              For rent
            </span>
          )}
          {isRent && typeof listing.deposit === 'number' && listing.deposit > 0 && (
            <span className="w-full font-mono text-xs text-plum/70 tabular-nums">
              Deposit {formatPrice(listing.deposit)} (refundable)
            </span>
          )}
        </div>
      </div>

      {/* 4. Condition meter */}
      {condition && (
        <div className="py-[var(--space-5)] space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono text-[12px] uppercase tracking-[0.12em] text-plum/60">
              Condition
            </span>
            <span className="font-sans text-sm font-medium text-plum">
              {condition.label}
            </span>
          </div>
          <div
            className="grid grid-cols-5 gap-1.5"
            role="img"
            aria-label={`Condition: ${condition.label} (${condition.score} of 5)`}
          >
            {[1, 2, 3, 4, 5].map((seg) => {
              const filled = seg <= condition.score;
              return (
                <span
                  key={seg}
                  className="block h-[6px] rounded-[3px] bg-plum/15 overflow-hidden"
                >
                  {filled && (
                    <motion.span
                      initial={reducedMotion ? false : { scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={
                        reducedMotion
                          ? { duration: 0 }
                          : { duration: 0.32, delay: (seg - 1) * 0.06, ease: [0.22, 1, 0.36, 1] }
                      }
                      style={{ transformOrigin: 'left center' }}
                      className="block w-full h-full bg-plum rounded-[3px]"
                    />
                  )}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. Spec sheet */}
      <dl className="divide-y divide-plum/15">
        {specRows.map((row) => (
          <div key={row.label} className="grid grid-cols-[minmax(6.5rem,0.9fr)_minmax(0,1.4fr)] gap-4 py-3 items-baseline">
            <dt className="font-mono text-[12px] uppercase tracking-[0.1em] text-plum/60">
              {row.label}
            </dt>
            <dd className="font-sans text-sm font-medium text-plum min-w-0 break-words" title={row.title}>
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      {/* 6. Description */}
      {desc && (
        <div className="py-[var(--space-5)] space-y-2.5">
          <h2 className="font-mono text-[12px] uppercase tracking-[0.12em] text-plum/60">
            About this item
          </h2>
          <p
            className={`font-sans text-[1rem] leading-[1.65] text-plum/90 whitespace-pre-line ${
              !expanded && isLongDesc ? 'line-clamp-6' : ''
            }`}
          >
            {desc}
          </p>
          {isLongDesc && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="btn-link text-sm font-medium text-plum"
            >
              {expanded ? 'Show less' : 'Read more'}
            </button>
          )}
        </div>
      )}

      {/* 7. Meetup + safety */}
      <div className="py-[var(--space-5)]">
        <div className="bg-mint/25 border border-plum/25 rounded-[14px] p-[var(--space-4)] flex items-start gap-3">
          <MapPin className="w-[18px] h-[18px] text-plum shrink-0 mt-0.5" strokeWidth={1.75} />
          <div className="space-y-1.5 min-w-0 flex-1">
            {listing.meetupSpot && (
              <p className="font-sans text-sm font-medium text-plum">
                Suggested meetup: {listing.meetupSpot}
              </p>
            )}
            <p className="font-sans text-sm text-plum/80">
              Meet in a public place on campus, in daylight.
            </p>
            <Link to="/safety" className="btn-link text-[13px] pt-0.5">
              Safety tips
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
