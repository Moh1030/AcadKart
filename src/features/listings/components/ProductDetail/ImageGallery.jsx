import LazyImage from '@/components/ui/LazyImage';
import ListingStatusBadge from '@/features/listings/components/ListingStatusBadge';
import PriceDropBadge from '@/features/listings/components/PriceDropBadge';


/**
 * Renders the image gallery with thumbnail controls and overlay badges.
 * @param {object} props
 * @param {string[]} props.images - Array of image URLs
 * @param {number} props.activeImage - Current active image index
 * @param {function} props.setActiveImage - Action to set active image index
 * @param {boolean} props.isSold - Whether the listing is sold
 * @param {object} props.listing - Listing metadata
 */
export default function ImageGallery({ images, activeImage, setActiveImage, isSold, listing }) {
  return (
    <div className="space-y-4">
      <div className="card overflow-hidden relative border border-plum/20 bg-plum/5 rounded-2xl shadow-sm">
        <div className="aspect-square">
          <LazyImage
            src={images[activeImage]}
            alt={listing.title}
            className={`w-full h-full object-cover transition-opacity duration-500 ${isSold ? 'grayscale opacity-70' : ''}`}
          />
        </div>
        <ListingStatusBadge status={listing.status} listingType={listing.listingType} size="md" />
        <PriceDropBadge listing={listing} isSold={isSold} className="absolute top-4 left-4 px-3 py-1.5" />
      </div>
      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto no-scrollbar py-1">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setActiveImage(i)}
              className={`w-20 h-20 rounded-xl overflow-hidden shrink-0 border transition-all ${activeImage === i ? 'border-plum/40 ring-2 ring-plum/30 opacity-100' : 'border-plum/20 opacity-60 hover:opacity-100'
                }`}
            >
              <img src={img} alt={`View ${i + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
