import { useReducedMotion, motion } from 'framer-motion';

/**
 * CircularText — slowly rotating circular stamp badge.
 * Static under prefers-reduced-motion.
 */
export default function CircularText({
  text = 'VERIFIED STUDENTS • CAMPUS ONLY • ',
  spinDuration = 22,
  size = 96,
  className = '',
}) {
  const prefersReduced = useReducedMotion();
  const letters = Array.from(text);
  const radius = size / 2 - 12;

  return (
    <motion.div
      aria-label={text.trim()}
      animate={prefersReduced ? { rotate: 0 } : { rotate: 360 }}
      transition={
        prefersReduced
          ? undefined
          : { repeat: Infinity, duration: spinDuration, ease: 'linear' }
      }
      className={`relative rounded-full bg-mint text-plum border-[1.5px] border-plum shadow-hard-sm flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      {letters.map((char, i) => {
        const angle = (360 / letters.length) * i;
        return (
          <span
            key={i}
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 font-mono text-[8px] font-medium uppercase leading-none"
            style={{
              transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-${radius}px)`,
            }}
          >
            {char}
          </span>
        );
      })}
      <span className="w-3 h-3 rounded-full bg-plum" aria-hidden="true" />
    </motion.div>
  );
}
