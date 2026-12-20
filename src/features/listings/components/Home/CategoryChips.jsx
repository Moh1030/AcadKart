import { lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { CATEGORIES } from '@/utils/types';

const ScrollVelocity = lazy(() =>
  import('@/components/reactbits/ScrollVelocity/ScrollVelocity')
);

/**
 * Marquee Band (Section 2) — solid plum background, Instrument Serif not-italic cream text, mint stars.
 */
export default function CategoryChips() {
  const navigate = useNavigate();

  return (
    <section
      aria-label="Browse categories marquee"
      className="bg-plum text-cream border-y-[1.5px] border-plum py-4 min-h-[76px] flex items-center"
    >
      <Suspense
        fallback={
          <div className="page-container flex items-center gap-6 overflow-x-auto no-scrollbar">
            {CATEGORIES.map((cat) => (
              <span key={cat} className="font-display not-italic text-3xl text-cream shrink-0">
                {cat}
              </span>
            ))}
          </div>
        }
      >
        <ScrollVelocity
          items={CATEGORIES}
          onItemClick={(cat) => navigate(`/search?category=${encodeURIComponent(cat)}`)}
          duration={34}
        />
      </Suspense>
    </section>
  );
}
