import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

/**
 * FlowingMenu — full-width editorial category rows in Instrument Serif.
 * On hover a solid mint panel flows in with sample listing thumbnails.
 * Mobile (<768px) falls back to a clean 2-column grid of mint cards.
 */
export default function FlowingMenu({ items = [], onItemClick }) {
  const prefersReduced = useReducedMotion();
  const [hoveredIdx, setHoveredIdx] = useState(null);

  return (
    <>
      {/* Desktop FlowingMenu rows */}
      <div className="hidden md:block border-t-[1.5px] border-plum">
        {items.map((item, idx) => {
          const isHovered = hoveredIdx === idx;
          return (
            <button
              key={item.label}
              type="button"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onFocus={() => setHoveredIdx(idx)}
              onBlur={() => setHoveredIdx(null)}
              onClick={() => onItemClick?.(item.label)}
              className="relative w-full overflow-hidden border-b-[1.5px] border-plum py-5 px-4 flex items-center justify-between text-left cursor-pointer group focus-visible:outline-2 focus-visible:outline-plum"
            >
              {/* Mint flowing hover panel */}
              <motion.span
                aria-hidden="true"
                initial={false}
                animate={{
                  y: isHovered ? '0%' : '100%',
                }}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { duration: 0.34, ease: [0.22, 1, 0.36, 1] }
                }
                className="absolute inset-0 bg-mint pointer-events-none"
              />

              <span className="relative z-10 flex items-baseline gap-4">
                <span className="font-mono text-xs text-plum/60 tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span
                  className={`font-display text-[clamp(2rem,4vw,3.25rem)] leading-none text-plum tracking-[-0.02em] transition-all duration-200 ${
                    isHovered ? 'not-italic translate-x-2' : ''
                  }`}
                >
                  {item.label}
                </span>
              </span>

              <span className="relative z-10 flex items-center gap-4">
                {/* Sample listing thumbnails on hover */}
                {isHovered && item.thumbnails?.length > 0 && (
                  <span className="flex items-center -space-x-2 mr-2">
                    {item.thumbnails.slice(0, 3).map((src, ti) => (
                      <img
                        key={ti}
                        src={src}
                        alt=""
                        aria-hidden="true"
                        className="w-14 h-10 object-cover rounded-[8px] border-[1.5px] border-plum shadow-hard-sm"
                        style={{ transform: `rotate(${(ti - 1) * 4}deg)` }}
                      />
                    ))}
                  </span>
                )}
                <span className="font-mono text-xs text-plum/75 uppercase tracking-wider">
                  {item.count > 0 ? `${item.count} live` : 'Browse'}
                </span>
                <span
                  aria-hidden="true"
                  className={`w-10 h-10 rounded-full border-[1.5px] border-plum flex items-center justify-center transition-colors duration-200 ${
                    isHovered ? 'bg-plum text-cream' : 'bg-transparent text-plum'
                  }`}
                >
                  <ArrowUpRight
                    className={`w-4 h-4 transition-transform duration-200 ${
                      isHovered ? 'rotate-45' : ''
                    }`}
                    strokeWidth={1.75}
                  />
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Mobile 2-column grid of mint cards */}
      <div className="grid grid-cols-2 gap-3 md:hidden">
        {items.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => onItemClick?.(item.label)}
            className="card card-hover p-4 text-left flex flex-col justify-between min-h-[88px]"
          >
            <span className="font-display text-2xl leading-tight text-plum">
              {item.label}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-plum/70 mt-2">
              {item.count > 0 ? `${item.count} active` : 'Explore →'}
            </span>
          </button>
        ))}
      </div>
    </>
  );
}
