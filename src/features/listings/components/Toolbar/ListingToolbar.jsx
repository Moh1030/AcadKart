import { useEffect, useRef, useState } from 'react';
import { SlidersHorizontal, ChevronDown, Check } from 'lucide-react';
import { CATEGORIES } from '@/utils/types';
import { SORT_OPTIONS } from '@/features/listings/hooks/useListingFilters';

export default function ListingToolbar({
  filters,
  activeFilterCount = 0,
  onTypeChange,
  onToggleCategory,
  onSortChange,
  onOpenDrawer,
  sticky = true,
}) {
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef(null);

  useEffect(() => {
    if (!sortOpen) return undefined;
    const onClick = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) setSortOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setSortOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [sortOpen]);

  const currentSort = SORT_OPTIONS.find((o) => o.value === filters.sort) || SORT_OPTIONS[0];

  return (
    <div
      className={`bg-cream border-b border-plum/15 py-3 ${
        sticky ? 'sticky top-[60px] lg:top-[72px] z-30' : ''
      }`}
    >
      <div className="page-container flex items-center gap-3">
        {/* Left: All | Buy | Rent segmented control */}
        <div
          role="tablist"
          aria-label="Filter by listing type"
          className="inline-flex items-center p-0.5 rounded-full border border-plum/25 shrink-0"
        >
          {[
            { key: 'all', label: 'All' },
            { key: 'buy', label: 'Buy' },
            { key: 'rent', label: 'Rent' },
          ].map((opt) => {
            const active = (filters.type || 'all') === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onTypeChange?.(opt.key)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                  active ? 'bg-plum text-cream' : 'text-plum hover:bg-mint/40'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Middle: horizontally scrollable category chips */}
        <div className="flex-1 flex items-center gap-2 overflow-x-auto no-scrollbar min-w-0">
          {CATEGORIES.map((cat) => {
            const active = (filters.categories || []).includes(cat);
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onToggleCategory?.(cat)}
                className={`chip ${active ? 'chip-active' : 'chip-default'}`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Right: Filters button + custom keyboard Sort dropdown */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            aria-label="Filters"
            onClick={onOpenDrawer}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-plum/25 text-xs font-medium text-plum hover:bg-mint/40 transition-colors whitespace-nowrap"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span className="hidden sm:inline">Filters</span>
            {activeFilterCount > 0 && (
              <span className="min-w-[18px] h-[18px] rounded-full bg-plum text-cream font-mono text-[10px] flex items-center justify-center px-1">
                {activeFilterCount}
              </span>
            )}
          </button>

          <div className="relative" ref={sortRef}>
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={sortOpen}
              onClick={() => setSortOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-plum/25 text-xs font-medium text-plum hover:bg-mint/40 transition-colors whitespace-nowrap"
            >
              <span className="hidden sm:inline text-plum/65">Sort:</span>
              <span>{currentSort.label}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${sortOpen ? 'rotate-180' : ''}`} strokeWidth={1.75} />
            </button>

            {sortOpen && (
              <ul
                role="listbox"
                className="absolute right-0 top-[calc(100%+6px)] w-48 surface-floating rounded-[12px] p-1.5 z-[var(--z-dropdown)] text-left"
              >
                {SORT_OPTIONS.map((opt) => {
                  const selected = opt.value === filters.sort;
                  return (
                    <li key={opt.value}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          onSortChange?.(opt.value);
                          setSortOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-[8px] text-xs font-medium transition-colors ${
                          selected ? 'bg-mint text-plum' : 'text-plum hover:bg-mint/35'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {selected && <Check className="w-3.5 h-3.5" strokeWidth={2} />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
