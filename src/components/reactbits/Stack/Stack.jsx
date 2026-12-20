import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Stack — draggable/clickable swipeable card stack for newest campus listings.
 * Supports card.render(isTop) so back cards stay opaque blank mint with zero ghost text.
 */
export default function Stack({ cards = [], onCardClick, className = '' }) {
  const prefersReduced = useReducedMotion();
  const [order, setOrder] = useState(cards.map((_, i) => i));

  const activeOrder =
    order.length === cards.length ? order : cards.map((_, i) => i);

  const sendToBack = (idx) => {
    if (activeOrder.length < 2) return;
    setOrder((prev) => {
      const list = prev.length === cards.length ? [...prev] : cards.map((_, i) => i);
      const pos = list.indexOf(idx);
      if (pos === -1) return list;
      const [item] = list.splice(pos, 1);
      list.unshift(item);
      return list;
    });
  };

  if (cards.length === 0) return null;

  return (
    <div className={`relative w-full h-full select-none ${className}`}>
      {activeOrder.map((cardIdx, stackPos) => {
        const card = cards[cardIdx];
        if (!card) return null;
        const depth = activeOrder.length - 1 - stackPos;
        const isTop = depth === 0;
        const rotate = prefersReduced ? 0 : (depth % 2 === 0 ? 1 : -1) * depth * 3.5;

        return (
          <motion.div
            key={card.id || cardIdx}
            drag={isTop && !prefersReduced && cards.length >= 2}
            dragConstraints={{ top: 0, bottom: 0, left: 0, right: 0 }}
            dragElastic={0.45}
            onDragEnd={(_, info) => {
              if (Math.abs(info.offset.x) > 70 || Math.abs(info.offset.y) > 70) {
                sendToBack(cardIdx);
              }
            }}
            onClick={() => {
              if (isTop && onCardClick) onCardClick(card);
            }}
            animate={
              prefersReduced
                ? { x: 0, y: 0, scale: 1, rotate: 0, opacity: isTop ? 1 : 0 }
                : {
                    scale: 1 - depth * 0.045,
                    y: depth * 10,
                    x: depth * 10,
                    rotate,
                    opacity: depth > 3 ? 0 : 1,
                  }
            }
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className={`absolute inset-0 ${isTop ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'}`}
            style={{ zIndex: stackPos + 1 }}
            aria-hidden={!isTop}
          >
            {typeof card.render === 'function' ? card.render(isTop) : card.content}
          </motion.div>
        );
      })}
    </div>
  );
}
