import PremiumButton from '@/components/ui/PremiumButton';

/**
 * Desktop buyer action panel for /listing/:id.
 */
export default function BuyerActionsPanel({
  listing,
  isSold,
  starting,
  onChatClick,
  onOfferClick,
}) {
  const isRent = listing?.listingType === 'rent';

  if (isSold) {
    return (
      <div className="py-5 space-y-3 border-b border-plum/15 text-left">
        <p className="font-sans text-[15px] font-medium text-plum">
          {isRent ? 'This item is currently rented out' : 'This item has been sold'}
        </p>
        <PremiumButton
          to={`/search?category=${encodeURIComponent(listing.category || '')}`}
          variant="secondary"
        >
          Browse similar items
        </PremiumButton>
      </div>
    );
  }

  return (
    <div className="py-5 border-b border-plum/15 flex flex-wrap items-center gap-3 text-left">
      <PremiumButton
        onClick={onChatClick}
        disabled={starting}
        className="flex-1 min-w-[12rem]"
      >
        {starting
          ? 'Starting chat...'
          : isRent
            ? 'Chat to rent'
            : 'Chat with seller'}
      </PremiumButton>
      {onOfferClick && (
        <PremiumButton
          variant="secondary"
          showArrow={false}
          onClick={onOfferClick}
          disabled={starting}
        >
          Make an offer
        </PremiumButton>
      )}
    </div>
  );
}
