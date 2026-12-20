/**
 * Displays status badges (such as 'SOLD') as a rotated rubber stamp on listing images.
 */
export default function ListingStatusBadge({ status, size = 'sm' }) {
  if (status !== 'sold') return null;

  const sizeClasses = size === 'sm' ? 'text-xs px-3 py-1' : 'text-sm px-5 py-1.5';

  return (
    <div className="absolute inset-0 bg-cream/65 flex items-center justify-center z-10">
      <span className={`stamp-sold ${sizeClasses}`}>SOLD</span>
    </div>
  );
}
