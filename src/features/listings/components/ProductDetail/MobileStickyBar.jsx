import { Heart } from 'lucide-react';
import PremiumButton from '@/components/ui/PremiumButton';
import { formatListingPrice } from '@/utils/format';
import ClickSpark from '@/components/reactbits/ClickSpark/ClickSpark';

/**
 * Fixed mobile action bar (<1024px) that replaces BottomNav on /listing/:id.
 */
export default function MobileStickyBar({
  listing,
  isSold,
  isOwner,
  wished,
  starting,
  markingSold,
  hidden = false,
  onChatClick,
  onWishlistClick,
  onEditClick,
  onToggleSold,
}) {
  if (hidden || !listing) return null;

  const isRent = listing.listingType === 'rent';

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-cream border-t border-plum/15 pb-[env(safe-area-inset-bottom)]">
      <div className="page-container h-[68px] flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono font-medium text-lg text-plum tabular-nums truncate leading-tight">
            {formatListingPrice(listing)}
          </p>
          {isSold && (
            <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-plum/60">
              {isRent ? 'Rented out' : 'Sold'}
            </p>
          )}
        </div>

        {isOwner ? (
          <div className="flex items-center gap-2 shrink-0">
            <PremiumButton size="sm" variant="secondary" showArrow={false} onClick={onEditClick}>
              Edit
            </PremiumButton>
            <PremiumButton
              size="sm"
              showArrow={false}
              onClick={onToggleSold}
              disabled={markingSold}
            >
              {markingSold ? '...' : isSold ? 'Relist' : isRent ? 'Rented' : 'Mark sold'}
            </PremiumButton>
          </div>
        ) : (
          <div className="flex items-center gap-2 shrink-0">
            {!isSold && (
              <PremiumButton size="sm" showArrow={false} onClick={onChatClick} disabled={starting}>
                {starting ? '...' : isRent ? 'Chat to rent' : 'Chat'}
              </PremiumButton>
            )}
            <ClickSpark sparkColor="rgb(var(--plum))">
              <button
                type="button"
                aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
                aria-pressed={wished}
                onClick={onWishlistClick}
                className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                  wished
                    ? 'bg-plum border-plum text-cream'
                    : 'bg-transparent border-plum/25 text-plum hover:bg-mint/40'
                }`}
              >
                <Heart className={`w-4 h-4 ${wished ? 'fill-cream' : ''}`} strokeWidth={1.75} />
              </button>
            </ClickSpark>
          </div>
        )}
      </div>
    </div>
  );
}
