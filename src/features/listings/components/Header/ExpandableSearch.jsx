import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Clock } from 'lucide-react';
import { useListings } from '@/features/listings/hooks/useListings';
import { CATEGORIES } from '@/utils/types';
import { formatListingPrice } from '@/utils/format';
import AnimatedList from '@/components/reactbits/AnimatedList/AnimatedList';
import ListingImage from '@/components/ui/ListingImage';

const RECENT_KEY = 'acadkart_recent_searches';
const MAX_RECENT = 5;

function loadRecentSearches() {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((s) => typeof s === 'string').slice(0, MAX_RECENT) : [];
  } catch {
    return [];
  }
}

function saveRecentSearch(q) {
  const trimmed = q.trim();
  if (!trimmed) return;
  try {
    const current = loadRecentSearches();
    const next = [trimmed, ...current.filter((x) => x.toLowerCase() !== trimmed.toLowerCase())].slice(0, MAX_RECENT);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

function clearRecentSearches() {
  try {
    localStorage.removeItem(RECENT_KEY);
  } catch {
    // ignore
  }
}

export default function ExpandableSearch({ expanded, onExpandChange, mobileOverlay = false }) {
  const navigate = useNavigate();
  const { listings } = useListings();
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState(loadRecentSearches);
  const [activeIdx, setActiveIdx] = useState(-1);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (expanded) {
      setRecent(loadRecentSearches());
      setActiveIdx(-1);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [expanded]);

  // Press "/" outside inputs to expand search
  useEffect(() => {
    if (mobileOverlay) return undefined;
    const onKey = (e) => {
      if (e.key === '/' && !expanded) {
        const tag = e.target?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) {
          return;
        }
        e.preventDefault();
        onExpandChange(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expanded, onExpandChange, mobileOverlay]);

  // Outside click closes search
  useEffect(() => {
    if (!expanded) return undefined;
    const onClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        onExpandChange(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [expanded, onExpandChange]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return listings
      .filter(
        (l) =>
          (l.title || '').toLowerCase().includes(q) ||
          (l.category || '').toLowerCase().includes(q) ||
          (l.description || '').toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [query, listings]);

  const submitSearch = (term) => {
    const q = term.trim();
    if (!q) return;
    saveRecentSearch(q);
    setRecent(loadRecentSearches());
    onExpandChange(false);
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onExpandChange(false);
    } else if (e.key === 'ArrowDown' && matches.length > 0) {
      e.preventDefault();
      setActiveIdx((i) => (i + 1) % matches.length);
    } else if (e.key === 'ArrowUp' && matches.length > 0) {
      e.preventDefault();
      setActiveIdx((i) => (i <= 0 ? matches.length - 1 : i - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIdx >= 0 && matches[activeIdx]) {
        const picked = matches[activeIdx];
        saveRecentSearch(picked.title);
        onExpandChange(false);
        navigate(`/listing/${picked.id}`);
      } else {
        submitSearch(query);
      }
    }
  };

  const handleBlur = (e) => {
    if (containerRef.current?.contains(e.relatedTarget)) return;
    if (!query.trim()) {
      onExpandChange(false);
    }
  };

  const listboxId = mobileOverlay ? 'mobile-search-suggestions' : 'header-search-suggestions';

  return (
    <div
      ref={containerRef}
      className={`relative flex items-center transition-all duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        mobileOverlay
          ? 'w-full'
          : expanded
          ? 'flex-1 max-w-[min(44rem,100%)]'
          : 'w-10 shrink-0'
      }`}
    >
      {!expanded && !mobileOverlay ? (
        <button
          type="button"
          onClick={() => onExpandChange(true)}
          aria-label="Search listings"
          title="Search (press /)"
          className="btn-icon"
        >
          <Search className="w-4 h-4" strokeWidth={1.75} />
        </button>
      ) : (
        <div className="w-full">
          <div className="flex items-center gap-2 h-10 px-3.5 rounded-full border border-plum bg-mint/20">
            <Search className="w-4 h-4 text-plum/70 shrink-0" strokeWidth={1.75} />
            <input
              ref={inputRef}
              type="text"
              role="combobox"
              aria-expanded={expanded}
              aria-controls={listboxId}
              aria-activedescendant={activeIdx >= 0 && matches[activeIdx] ? `opt-${matches[activeIdx].id}` : undefined}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIdx(-1);
              }}
              onKeyDown={handleKeyDown}
              onBlur={handleBlur}
              placeholder="Search textbooks, cycles, laptops..."
              className="flex-1 min-w-0 bg-transparent border-0 text-sm text-plum outline-none placeholder:text-plum/55"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                className="p-1 rounded-full text-plum/70 hover:text-plum"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            )}
            <button
              type="button"
              onClick={() => submitSearch(query)}
              className="text-xs font-semibold text-plum hover:underline px-1 shrink-0"
            >
              Search
            </button>
            <button
              type="button"
              aria-label="Close search"
              onClick={() => onExpandChange(false)}
              className="p-1 rounded-full text-plum/70 hover:text-plum shrink-0"
            >
              <X className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>

          {/* Suggestions panel */}
          <div
            id={listboxId}
            role="listbox"
            className="absolute top-[calc(100%+8px)] left-0 right-0 z-[70] bg-cream border border-plum/20 rounded-[14px] max-h-[60vh] overflow-y-auto p-4 space-y-4 text-left"
          >
            {/* 1. Recent searches */}
            {recent.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="eyebrow text-[10px]">Recent</span>
                  <button
                    type="button"
                    onClick={() => {
                      clearRecentSearches();
                      setRecent([]);
                    }}
                    className="font-mono text-[11px] text-plum/65 hover:text-plum underline"
                  >
                    clear
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recent.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => submitSearch(r)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-plum/20 text-xs font-medium text-plum hover:bg-mint/40 transition-colors"
                    >
                      <Clock className="w-3 h-3 text-plum/60" strokeWidth={1.75} />
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 2. Category chips */}
            <div>
              <span className="eyebrow text-[10px] block mb-2">Categories</span>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      onExpandChange(false);
                      navigate(`/search?category=${encodeURIComponent(cat)}`);
                    }}
                    className="px-3 py-1 rounded-full bg-mint/30 border border-plum/20 text-xs font-medium text-plum hover:bg-mint transition-colors"
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Live listing matches (AnimatedList) */}
            {query.trim() && (
              <div>
                <span className="eyebrow text-[10px] block mb-2">Matches</span>
                {matches.length === 0 ? (
                  <p className="text-body-sm text-plum/65 py-2">
                    No direct matches. Press Enter to search all listings.
                  </p>
                ) : (
                  <AnimatedList
                    items={matches}
                    className="space-y-1.5"
                    renderItem={(item, idx) => (
                      <button
                        id={`opt-${item.id}`}
                        role="option"
                        aria-selected={idx === activeIdx}
                        type="button"
                        onClick={() => {
                          saveRecentSearch(item.title);
                          onExpandChange(false);
                          navigate(`/listing/${item.id}`);
                        }}
                        className={`w-full flex items-center gap-3 p-2 rounded-[10px] text-left transition-colors ${
                          idx === activeIdx ? 'bg-mint' : 'hover:bg-mint/35'
                        }`}
                      >
                        <div className="w-11 h-11 rounded-[8px] border border-plum/20 overflow-hidden shrink-0">
                          <ListingImage
                            src={item.images?.[0]}
                            category={item.category}
                            title={item.title}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-plum truncate">{item.title}</p>
                          <p className="font-mono text-xs text-plum/75">
                            {formatListingPrice(item)}
                          </p>
                        </div>
                        <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-plum text-cream shrink-0">
                          {item.listingType === 'rent' ? 'Rent' : 'Buy'}
                        </span>
                      </button>
                    )}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
