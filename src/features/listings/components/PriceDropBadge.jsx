import { Tag } from 'lucide-react';

/**
 * Displays the "Price Drop" tag if an original price is present and greater than the current price.
 */
export default function PriceDropBadge({ listing, isSold, className = '' }) {
  if (!listing.originalPrice || listing.originalPrice <= listing.price || isSold) {
    return null;
  }
  return (
    <div
      className={`inline-flex items-center gap-1 bg-plum text-cream border-[1.5px] border-cream font-mono text-[10px] font-medium uppercase tracking-wider px-2.5 py-0.5 rounded-md z-10 ${className}`}
    >
      <Tag className="w-3 h-3" strokeWidth={1.75} />
      Price Drop
    </div>
  );
}
