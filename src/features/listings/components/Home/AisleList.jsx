import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { CATEGORIES } from '@/utils/types';
import ListingImage from '@/components/ui/ListingImage';

/**
 * Shared AisleList component used in BOTH the Header Buy ▾ mega-dropdown
 * and the full-width Landing Page "Browse by aisle" section.
 */
export default function AisleList({
  listings = [],
  variant = 'section', // 'compact' (mega-menu) | 'section' (landing)
  onSelect,
}) {
  const prefersReduced = useReducedMotion();
  const [canHover, setCanHover] = useState(false);
  const [hovered, setHovered] = useState(null);
  const thumbRef = useRef(null);
  const rafRef = useRef(null);
  const posRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (variant !== 'section' || typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, [variant]);

  useEffect(() => () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);

  const rows = useMemo(
    () =>
      CATEGORIES.map((name, idx) => {
        const matching = listings
          .filter((l) => l.category === name && (!l.status || l.status === 'active'))
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        const image = matching
          .map((l) => (Array.isArray(l.images) ? l.images[0] : ''))
          .find(Boolean);
        return {
          index: String(idx + 1).padStart(2, '0'),
          name,
          count: matching.length,
          image: image || '',
        };
      }),
    [listings]
  );

  const handleMouseMove = (e) => {
    if (variant !== 'section' || !canHover || prefersReduced) return;
    posRef.current = { x: e.clientX, y: e.clientY };
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      if (thumbRef.current) {
        thumbRef.current.style.transform = `translate3d(${posRef.current.x + 20}px, ${posRef.current.y - 60}px, 0)`;
      }
      rafRef.current = null;
    });
  };

  if (variant === 'compact') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
        {rows.map((row) => (
          <Link
            key={row.name}
            to={`/search?category=${encodeURIComponent(row.name)}`}
            onClick={() => onSelect?.(row.name)}
            className="flex items-center justify-between gap-3 py-2.5 px-2 -mx-2 rounded-[8px] border-b border-plum/15 hover:bg-mint/40 transition-all duration-150 group"
          >
            <span className="flex items-center gap-3 min-w-0">
              <span className="font-mono text-[11px] text-plum/60 tabular-nums shrink-0">
                {row.index}
              </span>
              <span className="font-sans font-semibold text-[16px] lowercase text-plum group-hover:translate-x-1 transition-transform truncate">
                {row.name}
              </span>
            </span>
            <span className="font-mono text-[11px] text-plum/65 tabular-nums shrink-0">
              ({row.count})
            </span>
          </Link>
        ))}
      </div>
    );
  }

  return (
    <div className="border-t border-plum/20" onMouseMove={handleMouseMove}>
      {rows.map((row) => {
        const isActive = canHover && hovered?.name === row.name;
        return (
          <Link
            key={row.name}
            to={`/search?category=${encodeURIComponent(row.name)}`}
            onMouseEnter={() => canHover && setHovered(row)}
            onMouseLeave={() => canHover && setHovered(null)}
            onClick={() => onSelect?.(row.name)}
            className="flex items-center justify-between gap-4 border-b border-plum/20 py-4 sm:py-5 px-2 -mx-2 rounded-[8px] hover:bg-mint/40 transition-colors duration-150 group"
          >
            <span className="flex items-center gap-4 sm:gap-6 min-w-0">
              <span className="font-mono text-xs text-plum/60 tabular-nums shrink-0">
                {row.index}
              </span>
              <span
                className="font-sans font-semibold lowercase text-plum transition-transform duration-200 truncate"
                style={{
                  fontSize: 'clamp(1.375rem, 2.5vw, 2.125rem)',
                  letterSpacing: '-0.025em',
                  transform: isActive ? 'translateX(4px)' : 'translateX(0)',
                }}
              >
                {row.name}
              </span>
            </span>

            <span className="flex items-center gap-3 shrink-0">
              <span className="font-mono text-xs text-plum/70 tabular-nums">
                ({row.count})
              </span>
              <span
                aria-hidden="true"
                className={`w-9 h-9 rounded-full border border-plum/25 flex items-center justify-center transition-colors duration-150 ${
                  isActive ? 'bg-plum text-cream border-plum' : 'text-plum'
                }`}
              >
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
              </span>
            </span>
          </Link>
        );
      })}

      {/* Cursor-following 160px thumbnail (desktop hover only) */}
      {canHover && !prefersReduced && hovered?.image && (
        <div
          ref={thumbRef}
          aria-hidden="true"
          className="fixed top-0 left-0 z-50 pointer-events-none w-[160px] aspect-[4/3] rounded-[10px] border border-plum bg-mint overflow-hidden"
          style={{ willChange: 'transform' }}
        >
          <ListingImage src={hovered.image} category={hovered.name} title={hovered.name} />
        </div>
      )}
    </div>
  );
}
