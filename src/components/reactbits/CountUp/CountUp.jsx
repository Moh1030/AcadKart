import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * CountUp — smoothly animates a real numeric counter once.
 * Renders the final value immediately under prefers-reduced-motion.
 */
export default function CountUp({ to = 0, from = 0, duration = 0.9, className = '' }) {
  const prefersReduced = useReducedMotion();
  const [value, setValue] = useState(prefersReduced ? to : from);

  useEffect(() => {
    if (prefersReduced) {
      setValue(to);
      return undefined;
    }

    let rafId;
    const start = performance.now();
    const span = to - from;
    const ms = Math.max(duration * 1000, 1);

    const tick = (now) => {
      const t = Math.min((now - start) / ms, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(from + span * eased));
      if (t < 1) rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [from, to, duration, prefersReduced]);

  return <span className={className}>{value}</span>;
}
