import { Link } from 'react-router-dom';
import { MessageCircle, Heart, Tag } from 'lucide-react';

export default function BuyerActionsPanel({
  listing,
  isSold,
  wished,
  starting,
  onChatClick,
  onOfferClick,
  onWishlistClick,
}) {
  if (isSold) {
    return (
      <div className="card p-6 bg-plum/5 text-center">
        <p className="font-display font-bold text-body-lg text-plum">This item has been sold</p>
        <Link to={`/search?category=${encodeURIComponent(listing.category)}`} className="btn-secondary mt-3 rounded-full">
          Browse similar items
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row gap-3 pt-2 text-left">
      <button type="button" onClick={onChatClick} disabled={starting} className="btn-primary flex-1 rounded-full">
        <MessageCircle className="w-4 h-4" strokeWidth={1.75} />
        {starting
          ? 'Starting chat...'
          : listing.listingType === 'rent'
          ? 'Chat to rent'
          : 'Chat with Seller'}
      </button>
      {onOfferClick && (
        <button type="button" onClick={onOfferClick} disabled={starting} className="btn-secondary rounded-full">
          <Tag className="w-4 h-4" strokeWidth={1.75} />
          Make Offer
        </button>
      )}
      <button
        type="button"
        onClick={onWishlistClick}
        aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
        className="btn-secondary rounded-full"
      >
        <Heart className={`w-4 h-4 ${wished ? 'fill-plum text-plum' : ''}`} strokeWidth={1.75} />
        {wished ? 'Saved' : 'Save'}
      </button>
    </div>
  );
}
