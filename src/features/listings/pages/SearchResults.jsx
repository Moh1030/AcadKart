import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import { useListings } from '@/features/listings/hooks/useListings';
import { useDebounce } from '@/hooks/useDebounce';
import ProductCard from '@/features/listings/components/ProductCard';
import { CATEGORIES } from '@/utils/types';
import { haversineKm } from '@/utils/geo';
import { useGeolocation } from '@/hooks/useGeolocation';


const CONDITIONS = ['New', 'Like New', 'Good', 'Fair', 'Poor'];
const SORT_OPTIONS = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'distance', label: 'Distance: Nearest First' },
  { value: 'newest', label: 'Newest First' },
];

export default function SearchResults() {
  const { location } = useGeolocation();
  const { listings } = useListings();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('q') || '');
  const debouncedSearch = useDebounce(search, 400);
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [maxPrice, setMaxPrice] = useState(Number(searchParams.get('maxPrice')) || 100000);
  const [maxDistance, setMaxDistance] = useState(Number(searchParams.get('maxDistance')) || 10);
  const [conditions, setConditions] = useState([]);
  const [sort, setSort] = useState(searchParams.get('sort') || 'relevance');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  useEffect(() => {
    setSearch(searchParams.get('q') || '');
  }, [searchParams]);

  useEffect(() => {
    const params = {};
    if (debouncedSearch) params.q = debouncedSearch;
    if (category) params.category = category;
    if (maxPrice < 100000) params.maxPrice = String(maxPrice);
    if (maxDistance < 10) params.maxDistance = String(maxDistance);
    if (sort !== 'relevance') params.sort = sort;
    setSearchParams(params, { replace: true });
  }, [debouncedSearch, category, maxPrice, maxDistance, sort]);

  const toggleCondition = (c) => {
    setConditions((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );
  };

  const clearFilters = () => {
    setCategory('');
    setMaxPrice(100000);
    setMaxDistance(10);
    setConditions([]);
    setSearch('');
  };

  const filtered = useMemo(() => {
    let result = listings.filter((l) => l.status !== 'sold');

    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      result = result.filter(
        (l) =>
          (l.title || '').toLowerCase().includes(q) ||
          (l.description || '').toLowerCase().includes(q) ||
          (l.category || '').toLowerCase().includes(q)
      );
    }

    if (category) {
      result = result.filter((l) => l.category === category);
    }

    result = result.filter((l) => l.price <= maxPrice);

    result = result.filter((l) => {
      const dist = haversineKm(location, l.location);
      return dist <= maxDistance;
    });

    if (conditions.length > 0) {
      result = result.filter((l) => conditions.includes(l.condition));
    }

    switch (sort) {
      case 'price-low':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'distance':
        result.sort(
          (a, b) =>
            haversineKm(location, a.location) -
            haversineKm(location, b.location)
        );
        break;
      case 'newest':
        result.sort((a, b) => b.createdAt - a.createdAt);
        break;
      default:
        result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }

    return result;
  }, [listings, debouncedSearch, category, maxPrice, maxDistance, conditions, sort]);

  const activeFilters = [];
  if (debouncedSearch) activeFilters.push({ label: `"${debouncedSearch}"`, onClear: () => setSearch('') });
  if (category) activeFilters.push({ label: category, onClear: () => setCategory('') });
  if (maxPrice < 100000) activeFilters.push({ label: `Under ₹${maxPrice}`, onClear: () => setMaxPrice(100000) });
  if (maxDistance < 10) activeFilters.push({ label: `Within ${maxDistance} km`, onClear: () => setMaxDistance(10) });
  conditions.forEach((c) => activeFilters.push({ label: c, onClear: () => toggleCondition(c) }));

  const FilterPanel = () => (
    <div className="space-y-6 text-left">
      {/* Category */}
      <div>
        <h3 className="text-label-bold text-slate-900 uppercase tracking-wide mb-2.5">Category</h3>
        <div className="space-y-1">
          <button
            onClick={() => setCategory('')}
            className={`w-full text-left px-3 py-1.5 rounded-lg text-body-sm font-medium transition-colors ${
              !category ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`w-full text-left px-3 py-1.5 rounded-lg text-body-sm font-medium transition-colors ${
                category === cat ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="text-label-bold text-slate-900 uppercase tracking-wide mb-2.5">Max Price</h3>
        <input
          type="range"
          min={100}
          max={100000}
          step={100}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-indigo-600 cursor-pointer"
        />
        <div className="flex justify-between text-body-sm text-slate-500 mt-1">
          <span>₹100</span>
          <span className="font-semibold text-slate-900">₹{maxPrice.toLocaleString('en-IN')}</span>
        </div>
      </div>

      {/* Distance */}
      <div>
        <h3 className="text-label-bold text-slate-900 uppercase tracking-wide mb-2.5">Distance</h3>
        <input
          type="range"
          min={1}
          max={10}
          step={1}
          value={maxDistance}
          onChange={(e) => setMaxDistance(Number(e.target.value))}
          className="w-full accent-indigo-600 cursor-pointer"
        />
        <div className="flex justify-between text-body-sm text-slate-500 mt-1">
          <span>1 km</span>
          <span className="font-semibold text-slate-900">{maxDistance} km</span>
        </div>
      </div>

      {/* Condition */}
      <div>
        <h3 className="text-label-bold text-slate-900 uppercase tracking-wide mb-2.5">Condition</h3>
        <div className="space-y-2">
          {CONDITIONS.map((c) => (
            <label key={c} className="flex items-center gap-2.5 cursor-pointer text-slate-700 hover:text-slate-900">
              <input
                type="checkbox"
                checked={conditions.includes(c)}
                onChange={() => toggleCondition(c)}
                className="w-4 h-4 rounded accent-indigo-600 cursor-pointer"
              />
              <span className="text-body-sm font-medium">{c}</span>
            </label>
          ))}
        </div>
      </div>

      <button onClick={clearFilters} className="btn-secondary w-full !py-2 text-body-sm">
        Clear All Filters
      </button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 sm:py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          {filtered.length} {filtered.length === 1 ? 'result' : 'results'}
        </h1>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFiltersMobile(true)}
            className="md:hidden btn-ghost !py-2 text-body-sm border border-slate-200"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </button>
          <div className="relative">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="appearance-none input-base !py-2 pr-9 text-body-sm cursor-pointer border-slate-200 bg-white"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Sort: {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Applied filter chips */}
      {activeFilters.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap mb-6">
          {activeFilters.map((f, i) => (
            <button
              key={i}
              onClick={f.onClear}
              className="chip chip-active hover:opacity-80 flex items-center gap-1.5"
            >
              {f.label}
              <X className="w-3 h-3" />
            </button>
          ))}
          <button onClick={clearFilters} className="text-body-sm text-indigo-600 font-semibold hover:underline ml-1">
            Clear all
          </button>
        </div>
      )}

      <div className="flex gap-8">
        {/* Desktop sidebar */}
        <aside className="hidden md:block w-64 shrink-0">
          <div className="card p-5 sticky top-24 border border-slate-200/80 shadow-sm">
            <FilterPanel />
          </div>
        </aside>

        {/* Results grid */}
        <div className="flex-1">
          {filtered.length === 0 ? (
            <div className="card p-12 text-center border border-slate-200/80">
              <p className="text-body-lg text-slate-700 font-semibold mb-1">No results found</p>
              <p className="text-body-sm text-slate-500 mb-6">Try adjusting your filters or search terms</p>
              <button onClick={clearFilters} className="btn-secondary">
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
              {filtered.map((listing) => (
                <ProductCard key={listing.id} listing={listing} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {showFiltersMobile && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowFiltersMobile(false)} />
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl max-h-[85vh] overflow-y-auto p-5 z-10 shadow-2xl">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
              <h2 className="text-title-md font-bold text-slate-900">Filters</h2>
              <button onClick={() => setShowFiltersMobile(false)} className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterPanel />
            <button
              onClick={() => setShowFiltersMobile(false)}
              className="btn-primary w-full mt-6"
            >
              Show {filtered.length} results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
