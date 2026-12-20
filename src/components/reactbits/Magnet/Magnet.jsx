import { useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Magnet — subtle desktop-only cursor pull for primary CTAs (padding 40, strength 3).
 * Disabled under prefers-reduced-motion and on viewports < 768px.
 */
export default function Magnet({
  children,
  padding = 40,
  strength = 3,
  className = '',
}) {
  const ref = useRef(null);
  const prefersReduced = useReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (e) => {
    if (prefersReduced || !ref.current) return;
    if (typeof window !== 'undefined' && window.innerWidth < 768) return;
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = Math.abs(cx - e.clientX);
    const dy = Math.abs(cy - e.clientY);
    if (dx < rect.width / 2 + padding && dy < rect.height / 2 + padding) {
      setOffset({
        x: (e.clientX - cx) / strength,
        y: (e.clientY - cy) / strength,
      });
    } else {
      setOffset({ x: 0, y: 0 });
    }
  };

  const reset = () => setOffset({ x: 0, y: 0 });

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      className={`inline-block ${className}`}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        transition:
          offset.x === 0 && offset.y === 0
            ? 'transform 350ms cubic-bezier(0.22, 1, 0.36, 1)'
            : 'transform 80ms linear',
      }}
    >
      {children}
    </div>
  );
}
