/**
 * Displays the "Price Drop" tag if an original price is present and greater than the current price.
 * @param {object} props
 * @param {object} props.listing - The listing object
 * @param {boolean} props.isSold - Whether the listing is sold
 * @param {string} props.className - Position and size classes for visual consistency
 */
export default function PriceDropBadge({ listing, isSold, className = '' }) {
  if (!listing.originalPrice || listing.originalPrice <= listing.price || isSold) {
    return null;
  }
  return (
    <div className={`bg-indigo-55 border border-indigo-100 text-indigo-700 text-[10px] font-bold uppercase tracking-wider rounded-full shadow-sm z-10 ${className}`}>
      Price Drop
    </div>
  );
}
