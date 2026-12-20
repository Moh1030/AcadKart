import { useReducedMotion, motion } from 'framer-motion';

/**
 * CircularText — responsive SVG circular stamp badge (mint fill, plum text, slow rotation).
 * Hugs the circle perimeter accurately at any fluid CSS width/height.
 */
export default function CircularText({
  text = 'VERIFIED STUDENTS • CAMPUS ONLY • ',
  spinDuration = 24,
  className = '',
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      aria-label={text.trim()}
      animate={prefersReduced ? { rotate: 0 } : { rotate: 360 }}
      transition={
        prefersReduced
          ? undefined
          : { repeat: Infinity, duration: spinDuration, ease: 'linear' }
      }
      className={`relative rounded-full bg-mint text-plum border-[1.5px] border-plum shadow-hard-sm flex items-center justify-center w-28 h-28 ${className}`}
    >
      <svg viewBox="0 0 160 160" className="w-full h-full" aria-hidden="true">
        <defs>
          <path
            id="acadkart-circle-text"
            d="M 80,80 m -58,0 a 58,58 0 1,1 116,0 a 58,58 0 1,1 -116,0"
          />
        </defs>
        <text
          fill="rgb(var(--plum))"
          fontFamily="DM Mono, ui-monospace, monospace"
          fontSize="11.5"
          fontWeight="500"
          letterSpacing="2.2"
        >
          <textPath href="#acadkart-circle-text" startOffset="0%">
            {text.toUpperCase()}
          </textPath>
        </text>
        <circle cx="80" cy="80" r="9" fill="rgb(var(--plum))" />
      </svg>
    </motion.div>
  );
}
