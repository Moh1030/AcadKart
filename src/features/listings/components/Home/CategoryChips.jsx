import { useNavigate } from 'react-router-dom';
import { CATEGORIES } from '@/utils/types';

export default function CategoryChips() {
  const navigate = useNavigate();

  return (
    <section className="max-w-7xl mx-auto px-4 md:px-6 py-8">
      <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => navigate(`/search?category=${encodeURIComponent(cat)}`)}
            className="chip chip-default font-display font-semibold shrink-0 cursor-pointer"
          >
            {cat}
          </button>
        ))}
      </div>
    </section>
  );
}
