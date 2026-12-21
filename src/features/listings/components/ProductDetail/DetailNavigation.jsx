import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

/**
 * Minimal monospace breadcrumb and mobile back icon button for /listing/:id.
 */
export default function DetailNavigation({ listing, onBack }) {
  const category = listing?.category || 'Listings';
  const title = listing?.title || '';

  return (
    <div className="flex items-center gap-2 min-w-0 mb-4 lg:mb-6">
      <button
        type="button"
        onClick={onBack}
        aria-label="Go back"
        className="lg:hidden w-11 h-11 -ml-2 shrink-0 rounded-full flex items-center justify-center text-plum hover:bg-mint/35 transition-colors cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" strokeWidth={1.75} />
      </button>

      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex items-center gap-1.5 font-mono text-[12px] text-plum/60 min-w-0">
          <li className="shrink-0">
            <Link to="/" className="hover:text-plum transition-colors">
              home
            </Link>
          </li>
          <li aria-hidden="true" className="shrink-0 text-plum/35">/</li>
          <li className="shrink-0">
            <Link
              to={`/search?category=${encodeURIComponent(category)}`}
              className="hover:text-plum transition-colors lowercase"
            >
              {category}
            </Link>
          </li>
          <li aria-hidden="true" className="shrink-0 text-plum/35">/</li>
          <li className="min-w-0 truncate text-plum/80 lowercase" aria-current="page" title={title}>
            {title}
          </li>
        </ol>
      </nav>
    </div>
  );
}
