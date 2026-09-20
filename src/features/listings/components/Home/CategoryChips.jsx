import { useNavigate } from 'react-router-dom';
import { CATEGORIES } from '@/utils/types';

export default function CategoryChips() {
  const navigate = useNavigate();

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 py-10">
      <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => navigate(`/search?category=${cat}`)}
            className="px-4 py-2 rounded-full text-xs font-semibold bg-white border border-gray-200/80 text-gray-700 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600 transition-all duration-200 shrink-0 shadow-xs"
          >
            {cat}
          </button>
        ))}
      </div>
    </section>
  );
}
