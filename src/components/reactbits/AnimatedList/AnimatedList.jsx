import { motion, useReducedMotion } from 'framer-motion';

/**
 * AnimatedList — staggered crisp entrance for dropdowns & conversation items.
 */
export default function AnimatedList({ items = [], renderItem, className = '' }) {
  const prefersReduced = useReducedMotion();

  return (
    <div className={className}>
      {items.map((item, idx) =>
        prefersReduced ? (
          <div key={item.id ?? idx}>{renderItem(item, idx)}</div>
        ) : (
          <motion.div
            key={item.id ?? idx}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.2,
              delay: Math.min(idx * 0.035, 0.25),
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {renderItem(item, idx)}
          </motion.div>
        )
      )}
    </div>
  );
}
