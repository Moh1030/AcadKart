import { useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * SpotlightCard — cursor-following mint spotlight strictly inside card bounds.
 * Zero glow blobs outside; flat surface + hard offset shadow preserved.
 */
export default function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgb(var(--mint) / 0.35)',
}) {
  const ref = useRef(null);
  const prefersReduced = useReducedMotion();
  const [pos, setPos] = useState({ x: 0, y: 0, active: false });

  const handleMove = (e) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top, active: true });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={() => setPos((p) => ({ ...p, active: false }))}
      className={`relative overflow-hidden ${className}`}
    >
      {!prefersReduced && pos.active && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute w-48 h-48 rounded-full transition-opacity duration-200"
          style={{
            left: pos.x - 96,
            top: pos.y - 96,
            backgroundColor: spotlightColor,
          }}
        />
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
