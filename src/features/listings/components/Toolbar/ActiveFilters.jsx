import { X } from 'lucide-react';
import { DEFAULT_MAX_DISTANCE, DEFAULT_MAX_PRICE } from '@/features/listings/hooks/useListingFilters';

export default function ActiveFilters({ filters, updateFilters, toggleCategory, toggleCondition, clearFilters }) {
  const chips = [];
  if (filters.q) chips.push({ key: 'q', label: `"${filters.q}"`, clear: () => updateFilters({ q: '' }) });
  if (filters.type !== 'all') chips.push({ key: 'type', label: filters.type === 'rent' ? 'For rent' : 'For sale', clear: () => updateFilters({ type: 'all', rentPeriod: '' }) });
  if (filters.rentPeriod) chips.push({ key: 'period', label: `Per ${filters.rentPeriod}`, clear: () => updateFilters({ rentPeriod: '' }) });
  filters.categories.forEach((cat) => chips.push({ key: `cat-${cat}`, label: cat, clear: () => toggleCategory(cat) }));
  filters.conditions.forEach((c) => chips.push({ key: `cond-${c}`, label: c, clear: () => toggleCondition(c) }));
  if (filters.minPrice > 0) chips.push({ key: 'min', label: `From ₹${filters.minPrice}`, clear: () => updateFilters({ minPrice: 0 }) });
  if (filters.maxPrice < DEFAULT_MAX_PRICE) chips.push({ key: 'max', label: `Under ₹${filters.maxPrice}`, clear: () => updateFilters({ maxPrice: DEFAULT_MAX_PRICE }) });
  if (filters.maxDistance < DEFAULT_MAX_DISTANCE) chips.push({ key: 'dist', label: `Within ${filters.maxDistance} km`, clear: () => updateFilters({ maxDistance: DEFAULT_MAX_DISTANCE }) });
  if (filters.campus) chips.push({ key: 'campus', label: 'My campus', clear: () => updateFilters({ campus: false }) });
  if (filters.scope === 'nearby' && !filters.college) chips.push({ key: 'nearby', label: 'Nearby colleges', clear: () => updateFilters({ scope: 'all' }) });

  if (chips.length === 0) return null;

  return (
    <div className="flex items-center flex-wrap gap-2 py-3">
      {chips.map((c) => (
        <button
          key={c.key}
          type="button"
          onClick={c.clear}
          className="chip chip-active !py-1 text-xs"
        >
          <span>{c.label}</span>
          <X className="w-3 h-3" strokeWidth={2} />
        </button>
      ))}
      <button type="button" onClick={clearFilters} className="btn-link text-xs ml-1">
        Clear all
      </button>
    </div>
  );
}
