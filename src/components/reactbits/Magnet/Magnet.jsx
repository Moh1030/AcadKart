import { useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Magnet — subtle desktop-only cursor pull for primary CTAs.
 * Disabled under prefers-reduced-motion and on small/touch viewports.
 */
export default function Magnet({ children, strength = 0.22, className = '' }) {
  const ref = useRef(null);
  const prefersReduced = useReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (e) => {
    if (prefersReduced || !ref.current) return;
    if (typeof window !== 'undefined' && window.innerWidth < 768) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const y = (e.clientY - (rect.top + rect.height / 2)) * strength;
    setOffset({ x, y });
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
        transition: offset.x === 0 && offset.y === 0 ? 'transform 220ms ease-out' : 'transform 60ms linear',
      }}
    >
      {children}
    </div>
  );
}
