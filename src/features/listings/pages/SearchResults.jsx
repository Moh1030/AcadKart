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
    <div className="space-y-6">
      {/* Category */}
      <div>
        <h3 className="text-label-bold text-on-surface uppercase tracking-wide mb-3">Category</h3>
        <div className="space-y-1.5">
          <button
            onClick={() => setCategory('')}
            className={`w-full text-left px-3 py-2 rounded-btn text-body-sm transition-colors ${
              !category ? 'bg-primary/10 text-primary font-semibold' : 'text-on-surface-variant hover:bg-surface-container-low'
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`w-full text-left px-3 py-2 rounded-btn text-body-sm transition-colors ${
                category === cat ? 'bg-primary/10 text-primary font-semibold' : 'text-on-surface-variant hover:bg-surface-container-low'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="text-label-bold text-on-surface uppercase tracking-wide mb-3">Max Price</h3>
        <input
          type="range"
          min={100}
          max={100000}
          step={100}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-primary"
        />
        <div className="flex justify-between text-body-sm text-on-surface-variant mt-1">
          <span>₹100</span>
          <span className="font-semibold text-on-surface">₹{maxPrice.toLocaleString('en-IN')}</span>
        </div>
      </div>

      {/* Distance */}
      <div>
        <h3 className="text-label-bold text-on-surface uppercase tracking-wide mb-3">Distance</h3>
        <input
          type="range"
          min={1}
          max={10}
          step={1}
          value={maxDistance}
          onChange={(e) => setMaxDistance(Number(e.target.value))}
          className="w-full accent-primary"
        />
        <div className="flex justify-between text-body-sm text-on-surface-variant mt-1">
          <span>1 km</span>
          <span className="font-semibold text-on-surface">{maxDistance} km</span>
        </div>
      </div>

      {/* Condition */}
      <div>
        <h3 className="text-label-bold text-on-surface uppercase tracking-wide mb-3">Condition</h3>
        <div className="space-y-2">
          {CONDITIONS.map((c) => (
            <label key={c} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={conditions.includes(c)}
                onChange={() => toggleCondition(c)}
                className="w-4 h-4 rounded-chip accent-primary"
              />
              <span className="text-body-sm text-on-surface-variant">{c}</span>
            </label>
          ))}
        </div>
      </div>

      <button onClick={clearFilters} className="btn-secondary w-full !py-2.5 text-body-sm">
        Clear All Filters
      </button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-12 py-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-headline-lg md:text-headline-lg text-on-surface">
          {filtered.length} {filtered.length === 1 ? 'result' : 'results'}
        </h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFiltersMobile(true)}
            className="md:hidden btn-ghost !py-2 text-body-sm"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </button>
          <div className="relative">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="appearance-none input-base !py-2 pr-9 text-body-sm cursor-pointer"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Sort: {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-outline pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Applied filter chips */}
      {activeFilters.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap mb-4">
          {activeFilters.map((f, i) => (
            <button
              key={i}
              onClick={f.onClear}
              className="chip chip-active hover:opacity-70"
            >
              {f.label}
              <X className="w-3 h-3" />
            </button>
          ))}
          <button onClick={clearFilters} className="text-body-sm text-primary font-medium hover:underline">
            Clear all
          </button>
        </div>
      )}

      <div className="flex gap-6">
        {/* Desktop sidebar */}
        <aside className="hidden md:block w-64 shrink-0">
          <div className="card p-4 sticky top-20">
            <FilterPanel />
          </div>
        </aside>

        {/* Results grid */}
        <div className="flex-1">
          {filtered.length === 0 ? (
            <div className="card p-12 text-center">
              <p className="text-body-lg text-on-surface-variant mb-2">No results found</p>
              <p className="text-body-sm text-outline mb-4">Try adjusting your filters or search terms</p>
              <button onClick={clearFilters} className="btn-secondary">
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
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
          <div className="absolute inset-0 bg-on-surface/40 backdrop-blur-sm" onClick={() => setShowFiltersMobile(false)} />
          <div className="absolute bottom-0 left-0 right-0 bg-surface-container-lowest rounded-t-card max-h-[85vh] overflow-y-auto p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-title-md text-on-surface">Filters</h2>
              <button onClick={() => setShowFiltersMobile(false)} className="p-1.5 rounded-btn hover:bg-surface-container">
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterPanel />
            <button
              onClick={() => setShowFiltersMobile(false)}
              className="btn-primary w-full mt-4"
            >
              Show {filtered.length} results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
