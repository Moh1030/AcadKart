import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { CATEGORIES } from '@/utils/types';
import {
  CONDITIONS,
  DEFAULT_MAX_DISTANCE,
  DEFAULT_MAX_PRICE,
  RENT_PERIODS,
} from '@/features/listings/hooks/useListingFilters';
import PremiumButton from '@/components/ui/PremiumButton';

export default function FilterDrawer({
  open,
  onClose,
  filters,
  updateFilters,
  toggleCategory,
  toggleCondition,
  clearFilters,
  resultCount = 0,
  canFilterCampus = false,
  canFilterNearby = false,
}) {
  const drawerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const prevActive = document.activeElement;
    drawerRef.current?.focus();

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'Tab' && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll(
          'button, input, select, [href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prevActive?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[var(--z-modal)] flex justify-end items-end md:items-stretch" role="dialog" aria-modal="true" aria-label="Filters">
      {/* Backdrop: plum/40, NO blur */}
      <div className="absolute inset-0 bg-plum/40" onClick={onClose} />

      <div
        ref={drawerRef}
        tabIndex={-1}
        className="relative z-10 w-full md:w-[26rem] max-h-[88vh] md:max-h-full bg-cream border-t md:border-t-0 md:border-l border-plum/20 rounded-t-[18px] md:rounded-none flex flex-col outline-none text-left"
      >
        {/* Mobile drag handle */}
        <div className="md:hidden flex justify-center pt-2.5 pb-1">
          <span className="w-10 h-1 rounded-full bg-plum/25" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-plum/15 shrink-0">
          <h2 className="font-display text-xl font-semibold text-plum">Filters</h2>
          <button type="button" onClick={onClose} aria-label="Close filters" className="btn-icon !w-9 !h-9">
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Type */}
          <div>
            <p className="eyebrow mb-2.5">Type</p>
            <div className="flex gap-2">
              {[
                { key: 'all', label: 'All' },
                { key: 'buy', label: 'Buy' },
                { key: 'rent', label: 'Rent' },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => updateFilters({ type: opt.key, rentPeriod: opt.key === 'rent' ? filters.rentPeriod : '' })}
                  className={`chip ${filters.type === opt.key ? 'chip-active' : 'chip-default'}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Rent period (only when type includes rent) */}
          {filters.type === 'rent' && (
            <div>
              <p className="eyebrow mb-2.5">Rent period</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => updateFilters({ rentPeriod: '' })}
                  className={`chip ${!filters.rentPeriod ? 'chip-active' : 'chip-default'}`}
                >
                  Any
                </button>
                {RENT_PERIODS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => updateFilters({ rentPeriod: p })}
                    className={`chip ${filters.rentPeriod === p ? 'chip-active' : 'chip-default'}`}
                  >
                    Per {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Category (multi-select) */}
          <div>
            <p className="eyebrow mb-2.5">Categories</p>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = filters.categories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className={`chip ${active ? 'chip-active' : 'chip-default'}`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price range */}
          <div>
            <p className="eyebrow mb-2.5">Price range (₹)</p>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label htmlFor="min-price" className="font-mono text-[11px] text-plum/70 block mb-1">
                  Min
                </label>
                <input
                  id="min-price"
                  type="number"
                  min={0}
                  max={filters.maxPrice}
                  value={filters.minPrice}
                  onChange={(e) => updateFilters({ minPrice: Math.max(0, Number(e.target.value) || 0) })}
                  className="input-base font-mono !py-2"
                />
              </div>
              <div>
                <label htmlFor="max-price" className="font-mono text-[11px] text-plum/70 block mb-1">
                  Max
                </label>
                <input
                  id="max-price"
                  type="number"
                  min={filters.minPrice}
                  max={DEFAULT_MAX_PRICE}
                  value={filters.maxPrice}
                  onChange={(e) => updateFilters({ maxPrice: Math.min(DEFAULT_MAX_PRICE, Number(e.target.value) || DEFAULT_MAX_PRICE) })}
                  className="input-base font-mono !py-2"
                />
              </div>
            </div>
            <div className="space-y-2">
              <input
                type="range"
                aria-label="Minimum price"
                min={0}
                max={DEFAULT_MAX_PRICE}
                step={100}
                value={filters.minPrice}
                onChange={(e) => updateFilters({ minPrice: Math.min(Number(e.target.value), filters.maxPrice) })}
                className="w-full accent-plum cursor-pointer"
              />
              <input
                type="range"
                aria-label="Maximum price"
                min={0}
                max={DEFAULT_MAX_PRICE}
                step={100}
                value={filters.maxPrice}
                onChange={(e) => updateFilters({ maxPrice: Math.max(Number(e.target.value), filters.minPrice) })}
                className="w-full accent-plum cursor-pointer"
              />
            </div>
          </div>

          {/* Condition checkboxes */}
          <div>
            <p className="eyebrow mb-2.5">Condition</p>
            <div className="grid grid-cols-2 gap-2">
              {CONDITIONS.map((cond) => (
                <label key={cond} className="flex items-center gap-2 text-sm text-plum cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.conditions.includes(cond)}
                    onChange={() => toggleCondition(cond)}
                    className="w-4 h-4 accent-plum rounded"
                  />
                  <span>{cond}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Distance slider */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="eyebrow">Max distance</p>
              <span className="font-mono text-xs text-plum">
                {filters.maxDistance >= DEFAULT_MAX_DISTANCE ? 'Any' : `${filters.maxDistance} km`}
              </span>
            </div>
            <input
              type="range"
              aria-label="Maximum distance in kilometers"
              min={1}
              max={DEFAULT_MAX_DISTANCE}
              step={1}
              value={filters.maxDistance}
              onChange={(e) => updateFilters({ maxDistance: Number(e.target.value) })}
              className="w-full accent-plum cursor-pointer"
            />
          </div>

          {/* Scope filter */}
          <div className="space-y-2.5">
            <span className="eyebrow block">Scope</span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={filters.scope === 'all'}
                onClick={() => updateFilters({ scope: 'all', college: '' })}
                className={`chip cursor-pointer ${filters.scope === 'all' ? 'chip-active' : 'chip-default'}`}
              >
                All listings
              </button>
              {canFilterNearby && (
                <button
                  type="button"
                  aria-pressed={filters.scope === 'nearby'}
                  onClick={() => updateFilters({ scope: 'nearby', college: '' })}
                  className={`chip cursor-pointer ${filters.scope === 'nearby' ? 'chip-active' : 'chip-default'}`}
                >
                  All nearby
                </button>
              )}
              {canFilterCampus && (
                <button
                  type="button"
                  aria-pressed={filters.scope === 'college'}
                  onClick={() => updateFilters({ scope: 'college', college: '' })}
                  className={`chip cursor-pointer ${filters.scope === 'college' ? 'chip-active' : 'chip-default'}`}
                >
                  My college only
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-plum/15 flex items-center justify-between gap-4 shrink-0">
          <button type="button" onClick={clearFilters} className="btn-link">
            Clear all
          </button>
          <PremiumButton onClick={onClose} size="sm" showArrow={false}>
            Show {resultCount} {resultCount === 1 ? 'result' : 'results'}
          </PremiumButton>
        </div>
      </div>
    </div>
  );
}
