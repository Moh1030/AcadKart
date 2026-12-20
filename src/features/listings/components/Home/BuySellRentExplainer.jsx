import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

const MODES = [
  {
    key: 'buy',
    label: 'Buy',
    steps: [
      { num: '01', title: 'Find it', desc: 'Filter by category, price, condition, or your own campus.' },
      { num: '02', title: 'Chat with the seller', desc: 'Message in-app or send an offer without sharing your number.' },
      { num: '03', title: 'Meet on campus', desc: 'Inspect in person at a public daytime spot and pay directly.' },
    ],
  },
  {
    key: 'sell',
    label: 'Sell',
    steps: [
      { num: '01', title: 'Add photos', desc: 'Snap a few clear pictures from your phone and pick a category.' },
      { num: '02', title: 'Set a price', desc: 'Price it fairly and add an optional safe campus meetup spot.' },
      { num: '03', title: 'Hand it over', desc: 'Accept an offer in chat and mark the listing sold once done.' },
    ],
  },
  {
    key: 'rent',
    label: 'Rent',
    steps: [
      { num: '01', title: 'Pick dates', desc: 'Browse items listed by day, week, or month for short-term needs.' },
      { num: '02', title: 'Agree a deposit', desc: 'Confirm rental duration and refundable deposit inside chat.' },
      { num: '03', title: 'Return it', desc: 'Meet back on campus when done and close the handoff cleanly.' },
    ],
  },
];

export default function BuySellRentExplainer() {
  const prefersReduced = useReducedMotion();
  const [active, setActive] = useState('buy');
  const current = MODES.find((m) => m.key === active) || MODES[0];

  return (
    <section className="bg-cream border-t border-plum/15 section-pad">
      <div className="page-container text-left">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
          <div>
            <p className="eyebrow mb-3">How it works</p>
            <h2
              className="font-display font-semibold text-plum"
              style={{
                fontSize: 'clamp(1.75rem, 3.2vw, 3rem)',
                lineHeight: 1.1,
                letterSpacing: '-0.03em',
              }}
            >
              Buy, sell or rent
            </h2>
          </div>

          {/* Segmented control with sliding plum indicator */}
          <div
            role="tablist"
            aria-label="Choose mode"
            className="inline-flex items-center p-1 rounded-full border border-plum/25 bg-mint/20 self-start"
          >
            {MODES.map((m) => {
              const selected = active === m.key;
              return (
                <button
                  key={m.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActive(m.key)}
                  className={`relative px-5 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    selected ? 'text-cream' : 'text-plum hover:text-plum'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="explainer-pill"
                      transition={prefersReduced ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 bg-plum rounded-full"
                    />
                  )}
                  <span className="relative z-10">{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.key}
            initial={prefersReduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="grid grid-cols-1 md:grid-cols-3 border-t border-plum/20"
          >
            {current.steps.map((step, i) => (
              <div
                key={step.num}
                className={`py-8 md:py-10 ${
                  i > 0 ? 'border-t md:border-t-0 md:border-l border-plum/20 md:pl-8' : ''
                } ${i < current.steps.length - 1 ? 'md:pr-8' : ''}`}
              >
                <span className="font-mono text-xs font-medium text-plum/65 block mb-4">
                  {step.num}
                </span>
                <h3 className="font-sans text-lg font-semibold text-plum mb-1.5">
                  {step.title}
                </h3>
                <p className="text-[15px] text-plum/75 leading-relaxed max-w-[30ch]">
                  {step.desc}
                </p>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
