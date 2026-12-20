import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronDown, School, Globe } from 'lucide-react';
import { useListings } from '@/features/listings/hooks/useListings';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useDebounce } from '@/hooks/useDebounce';
import ProductCard from '@/features/listings/components/ProductCard';
import EmptyIllustration from '@/components/ui/EmptyIllustration';
import { CATEGORIES } from '@/utils/types';
import { TEXTBOOK_BRANCHES, TEXTBOOK_SEMESTERS } from '@/features/listings/constants/campusOptions';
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
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const canFilterCampus = Boolean(user?.college);
  const [scope, setScope] = useState(canFilterCampus ? 'campus' : 'all');
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const debouncedSearch = useDebounce(search, 400);
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [branch, setBranch] = useState(searchParams.get('branch') || '');
  const [semester, setSemester] = useState(searchParams.get('semester') || '');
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
    if (category === 'Textbooks' && branch) params.branch = branch;
    if (category === 'Textbooks' && semester) params.semester = semester;
    if (maxPrice < 100000) params.maxPrice = String(maxPrice);
    if (maxDistance < 10) params.maxDistance = String(maxDistance);
    if (sort !== 'relevance') params.sort = sort;
    setSearchParams(params, { replace: true });
  }, [debouncedSearch, category, branch, semester, maxPrice, maxDistance, sort]);

  const toggleCondition = (c) => {
    setConditions((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );
  };

  const clearFilters = () => {
    setCategory('');
    setBranch('');
    setSemester('');
    setMaxPrice(100000);
    setMaxDistance(10);
    setConditions([]);
    setSearch('');
  };

  const filtered = useMemo(() => {
    let result = listings.filter((l) => l.status !== 'sold');

    if (scope === 'campus' && canFilterCampus) {
      result = result.filter((l) => l.sellerCollege === user.college);
    }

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

    if (category === 'Textbooks' && branch) {
      result = result.filter((l) => l.branch === branch);
    }

    if (category === 'Textbooks' && semester) {
      result = result.filter((l) => l.semester === semester);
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
  }, [listings, scope, canFilterCampus, user?.college, debouncedSearch, category, branch, semester, maxPrice, maxDistance, conditions, sort]);

  const activeFilters = [];
  if (debouncedSearch) activeFilters.push({ label: `"${debouncedSearch}"`, onClear: () => setSearch('') });
  if (category) activeFilters.push({ label: category, onClear: () => { setCategory(''); setBranch(''); setSemester(''); } });
  if (category === 'Textbooks' && branch) activeFilters.push({ label: branch, onClear: () => setBranch('') });
  if (category === 'Textbooks' && semester) activeFilters.push({ label: semester, onClear: () => setSemester('') });
  if (maxPrice < 100000) activeFilters.push({ label: `Under ₹${maxPrice}`, onClear: () => setMaxPrice(100000) });
  if (maxDistance < 10) activeFilters.push({ label: `Within ${maxDistance} km`, onClear: () => setMaxDistance(10) });
  conditions.forEach((c) => activeFilters.push({ label: c, onClear: () => toggleCondition(c) }));

  const FilterPanel = () => (
    <div className="space-y-6 text-left">
      {/* Category */}
      <div>
        <h3 className="text-label-bold text-plum uppercase tracking-wide mb-2.5">Category</h3>
        <div className="space-y-1">
          <button
            onClick={() => setCategory('')}
            className={`w-full text-left px-3 py-1.5 rounded-lg text-body-sm font-medium transition-colors ${
              !category ? 'bg-mint/30 text-plum font-semibold' : 'text-plum/70 hover:bg-plum/10'
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`w-full text-left px-3 py-1.5 rounded-lg text-body-sm font-medium transition-colors ${
                category === cat ? 'bg-mint/30 text-plum font-semibold' : 'text-plum/70 hover:bg-plum/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Textbook-only filters */}
      {category === 'Textbooks' && (
        <div className="space-y-3 p-3 rounded-[10px] bg-mint/25 border border-plum/25">
          <h3 className="font-mono text-[11px] font-medium text-plum uppercase tracking-wider">
            Textbook Filters
          </h3>
          <div>
            <label htmlFor="filter-branch" className="text-body-xs font-semibold text-plum mb-1 block">
              Branch
            </label>
            <select
              id="filter-branch"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="input-base !py-1.5 text-body-xs"
            >
              <option value="">All branches</option>
              {TEXTBOOK_BRANCHES.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="filter-semester" className="text-body-xs font-semibold text-plum mb-1 block">
              Semester
            </label>
            <select
              id="filter-semester"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="input-base !py-1.5 text-body-xs"
            >
              <option value="">All semesters</option>
              {TEXTBOOK_SEMESTERS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Price Range */}
      <div>
        <h3 className="text-label-bold text-plum uppercase tracking-wide mb-2.5">Max Price</h3>
        <input
          type="range"
          min={100}
          max={100000}
          step={100}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-plum cursor-pointer"
        />
        <div className="flex justify-between text-body-sm text-plum/70 mt-1">
          <span>₹100</span>
          <span className="font-semibold text-plum">₹{maxPrice.toLocaleString('en-IN')}</span>
        </div>
      </div>

      {/* Distance */}
      <div>
        <h3 className="text-label-bold text-plum uppercase tracking-wide mb-2.5">Distance</h3>
        <input
          type="range"
          min={1}
          max={10}
          step={1}
          value={maxDistance}
          onChange={(e) => setMaxDistance(Number(e.target.value))}
          className="w-full accent-plum cursor-pointer"
        />
        <div className="flex justify-between text-body-sm text-plum/70 mt-1">
          <span>1 km</span>
          <span className="font-semibold text-plum">{maxDistance} km</span>
        </div>
      </div>

      {/* Condition */}
      <div>
        <h3 className="text-label-bold text-plum uppercase tracking-wide mb-2.5">Condition</h3>
        <div className="space-y-2">
          {CONDITIONS.map((c) => (
            <label key={c} className="flex items-center gap-2.5 cursor-pointer text-plum hover:text-plum">
              <input
                type="checkbox"
                checked={conditions.includes(c)}
                onChange={() => toggleCondition(c)}
                className="w-4 h-4 rounded accent-plum cursor-pointer"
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-plum">
          {filtered.length} {filtered.length === 1 ? 'result' : 'results'}
        </h1>
        <div className="flex items-center gap-2.5 flex-wrap">
          {canFilterCampus && (
            <div className="inline-flex items-center p-1 rounded-full bg-cream border-[1.5px] border-plum">
              <button
                type="button"
                onClick={() => setScope('campus')}
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full font-mono text-[11px] font-medium transition-colors ${
                  scope === 'campus' ? 'bg-plum text-cream' : 'text-plum hover:bg-mint/30'
                }`}
              >
                <School className="w-3.5 h-3.5" strokeWidth={1.75} />
                My Campus
              </button>
              <button
                type="button"
                onClick={() => setScope('all')}
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full font-mono text-[11px] font-medium transition-colors ${
                  scope === 'all' ? 'bg-plum text-cream' : 'text-plum hover:bg-mint/30'
                }`}
              >
                <Globe className="w-3.5 h-3.5" strokeWidth={1.75} />
                All India
              </button>
            </div>
          )}
          <button
            onClick={() => setShowFiltersMobile(true)}
            className="md:hidden btn-ghost !py-2 text-body-sm border border-plum/20"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </button>
          <div className="relative">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="appearance-none input-base !py-2 pr-9 text-body-sm cursor-pointer border-plum/20 bg-cream"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Sort: {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-plum/50 pointer-events-none" />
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
          <button onClick={clearFilters} className="text-body-sm text-plum font-semibold hover:underline ml-1">
            Clear all
          </button>
        </div>
      )}

      <div className="flex gap-8">
        {/* Desktop sidebar */}
        <aside className="hidden md:block w-64 shrink-0">
          <div className="card p-5 sticky top-24 border border-plum/20 shadow-sm">
            <FilterPanel />
          </div>
        </aside>

        {/* Results grid */}
        <div className="flex-1">
          {filtered.length === 0 ? (
            <div className="card p-12 text-center">
              <EmptyIllustration type="listings" className="w-32 h-24 mb-4" />
              <p className="font-display text-xl text-plum font-bold mb-1">No results found</p>
              <p className="text-body-sm text-plum/70 mb-6">Try adjusting your filters, switching to All India, or broadening your search.</p>
              <div className="flex flex-wrap gap-3 justify-center">
                {scope === 'campus' && canFilterCampus && (
                  <button type="button" onClick={() => setScope('all')} className="btn-primary rounded-full">
                    Show All India
                  </button>
                )}
                <button type="button" onClick={clearFilters} className="btn-secondary rounded-full">
                  Clear Filters
                </button>
              </div>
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
          <div className="absolute inset-0 bg-plum" onClick={() => setShowFiltersMobile(false)} />
          <div className="absolute bottom-0 left-0 right-0 bg-cream rounded-t-2xl max-h-[85vh] overflow-y-auto p-5 z-10 shadow-hard-sm">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-plum/20">
              <h2 className="text-title-md font-bold text-plum">Filters</h2>
              <button type="button" aria-label="Close filters" onClick={() => setShowFiltersMobile(false)} className="p-1.5 rounded-xl text-plum/70 hover:bg-plum/10">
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
