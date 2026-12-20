import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { CATEGORIES } from '@/utils/types';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * BrowseAisle — ultra-minimal, editorial category index inside .page-container.
 * ≥1024px: 12-col grid (sticky 4-col heading + 8-col hairline list).
 * Desktop (hover:hover only): mint slide-in from left, text nudges 14px right,
 * arrow circle flips plum w/ rotated cream icon, 170px newest-listing thumbnail
 * tracks cursor via requestAnimationFrame. Touch devices get clean tappable rows.
 */
export default function BrowseAisle({ listings = [] }) {
  const prefersReduced = useReducedMotion();
  const [canHover, setCanHover] = useState(false);
  const [hovered, setHovered] = useState(null);
  const thumbRef = useRef(null);
  const rafRef = useRef(null);
  const posRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  useEffect(() => () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);

  const rows = useMemo(() => {
    const now = Date.now();
    return CATEGORIES.map((name, idx) => {
      const matching = listings
        .filter((l) => l.category === name && (!l.status || l.status === 'active'))
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      const hasNew = matching.some((l) => l.createdAt && now - l.createdAt <= DAY_MS);
      const image = matching
        .map((l) => (Array.isArray(l.images) ? l.images[0] : ''))
        .find(Boolean);
      return {
        index: String(idx + 1).padStart(2, '0'),
        name,
        count: matching.length,
        hasNew,
        image: image || '',
      };
    });
  }, [listings]);

  const handleMouseMove = (e) => {
    if (!canHover || prefersReduced) return;
    posRef.current = { x: e.clientX, y: e.clientY };
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      if (thumbRef.current) {
        thumbRef.current.style.transform = `translate3d(${posRef.current.x + 22}px, ${posRef.current.y - 68}px, 0) rotate(3deg)`;
      }
      rafRef.current = null;
    });
  };

  return (
    <section
      className="bg-cream border-b-[1.5px] border-plum"
      style={{ paddingBlock: 'clamp(3.5rem, 6vw, 6.5rem)' }}
      onMouseMove={handleMouseMove}
    >
      <div className="page-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start text-left">
        {/* Left 4 cols — sticky on ≥1024px */}
        <div className="lg:col-span-4 lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
          <p className="eyebrow mb-3">browse by aisle</p>
          <h2
            className="font-display not-italic text-plum mb-4 lowercase"
            style={{
              fontSize: 'clamp(2.5rem, 5vw, 5.5rem)',
              lineHeight: 0.94,
              letterSpacing: '-0.03em',
            }}
          >
            find your aisle
          </h2>
          <p className="text-[16px] text-plum/80 leading-relaxed mb-6 max-w-xs">
            Skip the noise of group chats. Jump straight to what students are pinning right now.
          </p>
          <Link to="/search" className="btn-link lowercase">
            see everything
            <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
          </Link>
        </div>

        {/* Right 8 cols — full-width hairline category list */}
        <div className="lg:col-span-8 border-t-[1.5px] border-plum">
          {rows.map((row, idx) => {
            const isEmpty = row.count === 0;
            const target = isEmpty ? '/sell' : `/search?category=${encodeURIComponent(row.name)}`;
            const isActive = canHover && hovered?.name === row.name;

            return (
              <motion.div
                key={row.name}
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.03, 0.25), ease: [0.22, 1, 0.36, 1] }}
              >
                <Link
                  to={target}
                  onMouseEnter={() => canHover && setHovered(row)}
                  onMouseLeave={() => canHover && setHovered(null)}
                  className="relative overflow-hidden flex items-center justify-between gap-4 border-b-[1.5px] border-plum px-2 sm:px-4 min-h-[64px] lg:min-h-[clamp(4.25rem,7vw,7rem)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum group"
                >
                  {/* Mint fill sliding left -> right (hover:hover only) */}
                  {canHover && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 bg-mint origin-left pointer-events-none"
                      style={{
                        transform: isActive ? 'scaleX(1)' : 'scaleX(0)',
                        transition: prefersReduced
                          ? 'none'
                          : 'transform 350ms cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    />
                  )}

                  {/* Left: index + category name */}
                  <span className="relative z-10 flex items-center gap-3 sm:gap-6 min-w-0">
                    <span className="font-mono text-xs text-plum/60 tabular-nums shrink-0">
                      {row.index}
                    </span>
                    <span
                      className="flex items-center gap-2.5 flex-wrap min-w-0"
                      style={{
                        transform: isActive ? 'translateX(14px)' : 'translateX(0)',
                        transition: prefersReduced
                          ? 'none'
                          : 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    >
                      <span
                        className="font-sans font-extrabold lowercase text-plum leading-[1.02] truncate"
                        style={{
                          fontSize: 'clamp(1.75rem, 4.6vw, 4.5rem)',
                          letterSpacing: '-0.04em',
                        }}
                      >
                        {row.name}
                      </span>
                      {row.hasNew && (
                        <span
                          className="inline-flex items-center px-2 py-0.5 rounded-full bg-mint text-plum border-[1.5px] border-plum font-mono text-[10px] font-medium lowercase leading-none shrink-0"
                          style={{ transform: 'rotate(-6deg)' }}
                        >
                          new
                        </span>
                      )}
                    </span>
                  </span>

                  {/* Right: active count or zero-count copy + 44px arrow circle */}
                  <span className="relative z-10 flex items-center gap-3 sm:gap-4 shrink-0">
                    {isEmpty ? (
                      <span className="hidden sm:inline font-mono text-[11px] text-plum/65 lowercase">
                        nothing here yet. be the first
                      </span>
                    ) : (
                      <span className="font-mono text-xs sm:text-sm text-plum/80 tabular-nums">
                        ({row.count})
                      </span>
                    )}
                    <span
                      aria-hidden="true"
                      className={`w-11 h-11 rounded-full border-[1.5px] border-plum flex items-center justify-center transition-colors duration-200 ${
                        isActive ? 'bg-plum text-cream' : 'bg-transparent text-plum'
                      }`}
                    >
                      <ArrowUpRight
                        className="w-5 h-5"
                        strokeWidth={1.75}
                        style={{
                          transform: isActive ? 'rotate(45deg)' : 'rotate(0deg)',
                          transition: prefersReduced
                            ? 'none'
                            : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                      />
                    </span>
                  </span>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Cursor-following 170px newest-listing thumbnail (hover:hover + non-reduced motion only) */}
      {canHover && !prefersReduced && hovered?.image && (
        <div
          ref={thumbRef}
          aria-hidden="true"
          className="fixed top-0 left-0 z-50 pointer-events-none w-[170px] aspect-[4/3] rounded-[10px] border-[1.5px] border-plum bg-mint shadow-hard overflow-hidden"
          style={{ willChange: 'transform' }}
        >
          <img
            src={hovered.image}
            alt=""
            className="w-full h-full object-cover"
          />
        </div>
      )}
    </section>
  );
}
