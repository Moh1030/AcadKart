import { lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { CATEGORIES } from '@/utils/types';

const ScrollVelocity = lazy(() =>
  import('@/components/reactbits/ScrollVelocity/ScrollVelocity')
);

export default function CategoryChips() {
  const navigate = useNavigate();

  return (
    <section className="border-b-[1.5px] border-plum bg-cream py-4 min-h-[72px] flex items-center">
      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-4 md:px-6 flex items-center gap-3 overflow-x-auto no-scrollbar">
            {CATEGORIES.map((cat) => (
              <span key={cat} className="chip chip-default font-display font-semibold shrink-0">
                {cat}
              </span>
            ))}
          </div>
        }
      >
        <ScrollVelocity
          items={CATEGORIES}
          onItemClick={(cat) => navigate(`/search?category=${encodeURIComponent(cat)}`)}
          duration={30}
        />
      </Suspense>
    </section>
  );
}
