import { Link } from 'react-router-dom';
import { MessageCircle, Heart } from 'lucide-react';

/**
 * Renders contact seller and wishlist toggle buttons for buyers or a sold message.
 * @param {object} props
 * @param {object} props.listing - Listing object
 * @param {boolean} props.isSold - Whether the item is sold
 * @param {boolean} props.wished - Whether the item is in user's wishlist
 * @param {boolean} props.starting - Message initialization state
 * @param {function} props.onChatClick - Chat handler
 * @param {function} props.onWishlistClick - Wishlist toggle handler
 */
export default function BuyerActionsPanel({
  listing,
  isSold,
  wished,
  starting,
  onChatClick,
  onWishlistClick,
}) {
  if (isSold) {
    return (
      <div className="card p-6 bg-ink/5 text-center border-ink/20">
        <p className="text-body-md text-ink/70">This item has been sold</p>
        <Link to={`/search?category=${listing.category}`} className="btn-secondary mt-3">
          Browse similar items
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row gap-4 pt-4 text-left">
      <button onClick={onChatClick} disabled={starting} className="btn-primary flex-1">
        <MessageCircle className="w-5 h-5" />
        {starting ? 'Starting chat...' : 'Chat with Seller'}
      </button>
      <button
        onClick={onWishlistClick}
        className="btn-secondary"
      >
        <Heart className={`w-5 h-5 ${wished ? 'fill-plum text-ink' : ''}`} />
        {wished ? 'In Wishlist' : 'Add to Wishlist'}
      </button>
    </div>
  );
}
