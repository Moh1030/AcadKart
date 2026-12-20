import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

/**
 * ClickSpark — tiny crisp radiating ticks on click (e.g. wishlist heart toggle).
 * Spark color defaults to current ink token (plum on light, cream on dark / or mint via CSS var).
 */
export default function ClickSpark({ children, sparkColor = 'rgb(var(--accent))', className = '' }) {
  const prefersReduced = useReducedMotion();
  const [bursts, setBursts] = useState([]);

  const trigger = () => {
    if (prefersReduced) return;
    const id = Date.now() + Math.random();
    setBursts((prev) => [...prev, id]);
    setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b !== id));
    }, 450);
  };

  const angles = [0, 45, 90, 135, 180, 225, 270, 315];

  return (
    <span className={`relative inline-flex ${className}`} onClick={trigger}>
      {children}
      <AnimatePresence>
        {bursts.map((id) => (
          <span
            key={id}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center z-40"
          >
            {angles.map((deg) => (
              <motion.span
                key={deg}
                initial={{ opacity: 1, scaleX: 1, x: 0, y: 0 }}
                animate={{
                  opacity: 0,
                  scaleX: 0.4,
                  x: Math.cos((deg * Math.PI) / 180) * 20,
                  y: Math.sin((deg * Math.PI) / 180) * 20,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.38, ease: 'easeOut' }}
                className="absolute w-2 h-[2px] rounded-full"
                style={{
                  backgroundColor: sparkColor,
                  transformOrigin: 'center',
                  rotate: `${deg}deg`,
                }}
              />
            ))}
          </span>
        ))}
      </AnimatePresence>
    </span>
  );
}
