/**
 * Displays SOLD or Rented out rubber stamp on listing images.
 */
export default function ListingStatusBadge({ status, listingType = 'sale', size = 'sm' }) {
  if (status !== 'sold') return null;

  const sizeClasses = size === 'sm' ? 'text-[11px] px-3 py-1' : 'text-sm px-5 py-1.5';
  const label = listingType === 'rent' ? 'Rented out' : 'SOLD';

  return (
    <div className="absolute inset-0 bg-plum/20 flex items-center justify-center z-10">
      <span className={`stamp-sold ${sizeClasses}`}>{label}</span>
    </div>
  );
}
