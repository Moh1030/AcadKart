import { Link } from 'react-router-dom';
import { Heart, Share2, MapPin, Eye, Clock, ShieldCheck, BookOpen } from 'lucide-react';
import ConditionBadge from '@/features/listings/components/ConditionBadge';
import { formatListingPrice, formatPrice, formatTimeAgo } from '@/utils/format';
import { formatDistance } from '@/utils/geo';
import { useToast } from '@/hooks/useToast';
import ClickSpark from '@/components/reactbits/ClickSpark/ClickSpark';
import { BRAND } from '@/config/brand';

export default function ProductInfo({ listing, wished, toggleWishlist, distance }) {
  const { showToast } = useToast();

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
        showToast('Listing link copied to clipboard!', 'success');
      } else {
        showToast('Copy this link from your address bar.', 'info');
      }
    } catch (err) {
      if (err?.name !== 'AbortError') {
        showToast("Couldn't share link — try copying the URL.", 'error');
      }
    }
  };

  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <ConditionBadge
              condition={listing.condition}
              className="chip chip-default !py-1 font-mono text-[11px] uppercase"
            />
            {listing.branch && (
              <span className="chip bg-mint text-plum border-plum !py-1 font-mono text-[11px]">
                <BookOpen className="w-3 h-3" strokeWidth={1.75} />
                {listing.branch}
              </span>
            )}
            {listing.semester && (
              <span className="chip bg-mint/40 text-plum border-plum/40 !py-1 font-mono text-[11px]">
                {listing.semester}
              </span>
            )}
          </div>
          <h1 className="font-display text-3xl lg:text-4xl font-extrabold tracking-tight text-plum leading-tight">
            {listing.title}
          </h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <ClickSpark sparkColor="rgb(var(--plum))">
            <button
              type="button"
              aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
              onClick={() => toggleWishlist(listing.id)}
              className="p-3 rounded-[10px] bg-cream border-[1.5px] border-plum shadow-hard-sm text-plum hover:bg-mint/35 transition-colors"
            >
              <Heart className={`w-5 h-5 ${wished ? 'fill-plum text-plum' : ''}`} strokeWidth={1.75} />
            </button>
          </ClickSpark>
          <button
            type="button"
            aria-label="Share listing"
            onClick={handleShare}
            className="p-3 rounded-[10px] bg-cream border-[1.5px] border-plum shadow-hard-sm text-plum hover:bg-mint/35 transition-colors"
          >
            <Share2 className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-baseline gap-3">
        <span className="price-tag text-3xl font-semibold">{formatListingPrice(listing)}</span>
        {listing.listingType === 'rent' && (
          <span className="px-2.5 py-0.5 rounded-full bg-plum text-cream font-mono text-[11px] uppercase tracking-wider">
            For rent
          </span>
        )}
        {listing.listingType === 'rent' && typeof listing.deposit === 'number' && listing.deposit > 0 && (
          <span className="font-mono text-sm text-plum/75">
            Deposit {formatPrice(listing.deposit)}
          </span>
        )}
        {listing.listingType !== 'rent' && listing.originalPrice && listing.originalPrice > listing.price && (
          <span className="font-mono text-body-lg text-plum/50 line-through">
            {formatPrice(listing.originalPrice)}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-plum/70 py-4 border-y-[1.5px] border-dashed border-plum/30">
        <span className="flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-plum/60" strokeWidth={1.75} />
          {formatDistance(distance)}
        </span>
        <span className="flex items-center gap-1.5">
          <Eye className="w-4 h-4 text-plum/60" strokeWidth={1.75} />
          {listing.views || 0} views
        </span>
        <span className="flex items-center gap-1.5">
          <Clock className="w-4 h-4 text-plum/60" strokeWidth={1.75} />
          {formatTimeAgo(listing.createdAt)}
        </span>
      </div>

      {listing.meetupSpot && (
        <div className="p-3.5 rounded-[10px] bg-mint/30 border-[1.5px] border-plum/40 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 font-mono text-xs text-plum font-medium">
            <MapPin className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            Meetup spot: <strong>{listing.meetupSpot}</strong>
          </span>
          <Link
            to="/safety"
            className="inline-flex items-center gap-1 font-mono text-[11px] text-plum underline underline-offset-4 hover:opacity-80"
          >
            <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
            Meet in public, daytime
          </Link>
        </div>
      )}

      <div className="space-y-2">
        <h3 className="font-display text-body-lg font-bold text-plum">Description</h3>
        <p className="text-body-sm text-plum/80 leading-relaxed whitespace-pre-line">
          {listing.description}
        </p>
      </div>
    </>
  );
}
