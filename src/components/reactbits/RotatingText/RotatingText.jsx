import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

/**
 * RotatingText — smoothly rotates a short word/phrase inside a mint pill.
 * Static first word under prefers-reduced-motion.
 */
export default function RotatingText({
  texts = [],
  interval = 2400,
  className = '',
}) {
  const prefersReduced = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (prefersReduced || texts.length < 2) return undefined;
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % texts.length);
    }, interval);
    return () => clearInterval(id);
  }, [prefersReduced, texts.length, interval]);

  if (texts.length === 0) return null;

  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden rounded-full bg-mint text-plum border-[1.5px] border-plum px-3.5 py-0.5 font-sans font-bold align-baseline min-w-[11ch] ${className}`}
    >
      {prefersReduced ? (
        <span className="whitespace-nowrap">{texts[0]}</span>
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={texts[index]}
            initial={{ y: '70%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            exit={{ y: '-70%', opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="whitespace-nowrap inline-block"
          >
            {texts[index]}
          </motion.span>
        </AnimatePresence>
      )}
    </span>
  );
}
