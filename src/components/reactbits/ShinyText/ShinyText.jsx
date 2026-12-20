import { motion, useReducedMotion } from 'framer-motion';

/**
 * ShinyText — subtle opacity sheen pulse on cream text (no gradient, no extra colors).
 * Used once on the closing CTA headline. Static under prefers-reduced-motion.
 */
export default function ShinyText({ text = '', className = '' }) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <span className={className}>{text}</span>;
  }

  return (
    <motion.span
      className={className}
      animate={{ opacity: [0.88, 1, 0.88] }}
      transition={{ repeat: Infinity, duration: 3.6, ease: 'easeInOut' }}
    >
      {text}
    </motion.span>
  );
}
