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
        <div className="mb-10">
          <p className="eyebrow mb-3">How it works</p>
          {/* Simple underlined text tabs directly below eyebrow */}
          <div
            role="tablist"
            aria-label="Choose mode"
            className="flex items-center overflow-x-auto no-scrollbar py-1.5 px-1 -mx-1"
            style={{ gap: 'clamp(1.25rem, 3.5vw, 2.75rem)' }}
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
                  className={`bg-transparent font-display font-semibold whitespace-nowrap shrink-0 pb-[0.14em] border-b-[0.08em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-plum cursor-pointer ${
                    selected
                      ? 'text-plum border-plum'
                      : 'text-plum/60 border-transparent hover:text-plum'
                  }`}
                  style={{
                    fontSize: 'clamp(1.75rem, 3.2vw, 3rem)',
                    lineHeight: 1.1,
                    letterSpacing: '-0.03em',
                  }}
                >
                  {m.label}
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
                <span className="font-mono text-xs font-medium text-plum/80 block mb-4">
                  {step.num}
                </span>
                <h3 className="font-sans text-lg font-semibold text-plum mb-1.5">
                  {step.title}
                </h3>
                <p className="text-[15px] text-plum/85 leading-relaxed max-w-[30ch]">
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
