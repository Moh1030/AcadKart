import { ChevronLeft } from 'lucide-react';
import Breadcrumbs from '@/components/layout/Breadcrumbs';


/**
 * Renders the top breadcrumbs and back button navigation for listing details.
 * @param {object} props
 * @param {object} props.listing - The listing metadata object
 * @param {function} props.onBack - Back button navigation callback
 */
export default function DetailNavigation({ listing, onBack }) {
  return (
    <>
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: listing.category, to: `/search?category=${listing.category}` },
          { label: listing.title },
        ]}
      />

      <button onClick={onBack} className="md:hidden btn-ghost !px-2 mb-4 flex items-center gap-1">
        <ChevronLeft className="w-4 h-4" /> Back
      </button>
    </>
  );
}
