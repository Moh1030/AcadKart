/**
 * Displays status badges (such as 'SOLD') as an overlay on top of listing images.
 * @param {object} props
 * @param {string} props.status - The status of the listing (e.g. 'sold')
 * @param {string} [props.size='sm'] - The size of the badge ('sm' | 'md')
 */
export default function ListingStatusBadge({ status, size = 'sm' }) {
  if (status !== 'sold') return null;

  const sizeClasses = size === 'sm'
    ? 'text-body-xs px-3 py-1.5 shadow-sm'
    : 'text-body-sm px-4 py-2 shadow-md';

  return (
    <div className="absolute inset-0 bg-white/30 backdrop-blur-[2px] flex items-center justify-center z-10">
      <span className={`bg-gray-900/90 text-white font-bold uppercase tracking-widest rounded-full ${sizeClasses}`}>
        SOLD
      </span>
    </div>
  );
}
