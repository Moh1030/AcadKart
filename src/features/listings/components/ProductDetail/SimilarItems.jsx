import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from '@/features/listings/components/ProductCard';

/**
 * Reusable horizontal scroll-snap row of ProductCard items.
 * Supports desktop prev/next buttons (>=1024px) with no auto-scroll.
 */
export default function SimilarItems({ title = 'Similar items', items, similar }) {
  const list = Array.isArray(items) ? items : Array.isArray(similar) ? similar : [];
  const scrollerRef = useRef(null);

  if (list.length === 0) return null;

  const scrollByAmount = (dir) => {
    const el = scrollerRef.current;
    if (!el) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const step = Math.max(252, Math.floor(el.clientWidth * 0.75));
    el.scrollBy({
      left: dir * step,
      behavior: reduced ? 'auto' : 'smooth',
    });
  };

  return (
    <section className="mt-14 lg:mt-20 pt-10 border-t border-plum/15 text-left">
      <div className="flex items-center justify-between gap-4 mb-5">
        <h2 className="font-sans font-semibold text-plum text-[clamp(1.375rem,2.5vw,2rem)] tracking-[-0.025em] leading-tight">
          {title}
        </h2>

        {list.length > 2 && (
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollByAmount(-1)}
              aria-label={`Scroll ${title} left`}
              className="w-9 h-9 rounded-full border border-plum/25 bg-transparent text-plum hover:bg-mint/50 transition-colors flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount(1)}
              aria-label={`Scroll ${title} right`}
              className="w-9 h-9 rounded-full border border-plum/25 bg-transparent text-plum hover:bg-mint/50 transition-colors flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
        )}
      </div>

      <div
        ref={scrollerRef}
        className="flex gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2"
      >
        {list.map((l) => (
          <div key={l.id} className="w-[15rem] shrink-0 snap-start">
            <ProductCard listing={l} />
          </div>
        ))}
      </div>
    </section>
  );
}
