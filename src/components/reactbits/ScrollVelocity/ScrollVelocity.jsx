import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * ScrollVelocity — horizontal marquee strip that pauses on hover.
 * Renders as a clean scrollable row under prefers-reduced-motion.
 */
export default function ScrollVelocity({
  items = [],
  onItemClick,
  duration = 28,
  className = '',
}) {
  const prefersReduced = useReducedMotion();
  const [paused, setPaused] = useState(false);

  if (prefersReduced) {
    return (
      <div className={`flex items-center gap-3 overflow-x-auto no-scrollbar py-2 ${className}`}>
        {items.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onItemClick?.(item)}
            className="chip chip-default font-display font-semibold shrink-0 cursor-pointer"
          >
            {item}
          </button>
        ))}
      </div>
    );
  }

  const renderTrack = (prefix) => (
    <div className="flex items-center shrink-0 gap-6 pr-6">
      {items.map((item, i) => (
        <div key={`${prefix}-${item}-${i}`} className="flex items-center gap-6 shrink-0">
          <button
            type="button"
            onClick={() => onItemClick?.(item)}
            className="font-display font-bold text-xl sm:text-2xl text-ink hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
          >
            {item}
          </button>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="w-4 h-4 text-mint shrink-0 fill-mint stroke-plum"
            strokeWidth="1.75"
          >
            <path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z" />
          </svg>
        </div>
      ))}
    </div>
  );

  return (
    <div
      className={`overflow-hidden w-full min-h-[52px] flex items-center ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <motion.div
        className="flex shrink-0"
        animate={paused ? undefined : { x: ['0%', '-50%'] }}
        transition={{ repeat: Infinity, duration, ease: 'linear' }}
      >
        {renderTrack('a')}
        {renderTrack('b')}
      </motion.div>
    </div>
  );
}
