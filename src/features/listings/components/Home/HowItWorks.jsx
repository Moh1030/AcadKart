import { lazy, Suspense } from 'react';

const ScrollReveal = lazy(() =>
  import('@/components/reactbits/ScrollReveal/ScrollReveal')
);

const STEPS = [
  {
    num: '01',
    title: 'Verify with college email & ID',
    desc: 'Every member confirms their student status before posting a listing or starting a chat — keeping strangers off the board.',
  },
  {
    num: '02',
    title: 'Post or chat in-app',
    desc: 'Pin photos with your asking price and optional textbook details, or send structured offers inside chat without exposing your number.',
  },
  {
    num: '03',
    title: 'Meet at a safe campus spot',
    desc: 'Pick a public daytime spot like the library entrance, canteen, or main gate. Inspect the item in person and hand it over.',
  },
];

/**
 * Section 5 — solid mint band with oversized Instrument Serif numerals 01 / 02 / 03 in plum.
 */
export default function HowItWorks() {
  return (
    <section className="bg-mint text-plum border-y-[1.5px] border-plum py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 md:px-6 text-left">
        <p className="eyebrow mb-3">How it works</p>
        <h2 className="font-display text-[clamp(2.25rem,5vw,4rem)] leading-[1] tracking-[-0.025em] text-plum mb-12 max-w-2xl">
          Three simple steps from dorm shelf to <span className="italic">sold</span>.
        </h2>

        <Suspense fallback={null}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
            {STEPS.map((step, idx) => (
              <ScrollReveal key={step.num} delay={idx * 0.08}>
                <div className="border-t-[1.5px] border-plum pt-5">
                  <span className="font-display text-[clamp(3.75rem,6vw,5.5rem)] leading-[0.88] text-plum block mb-4 tabular-nums">
                    {step.num}
                  </span>
                  <h3 className="font-sans text-[18px] font-bold text-plum mb-2 leading-snug">
                    {step.title}
                  </h3>
                  <p className="text-[15px] text-plum/80 leading-[1.6]">
                    {step.desc}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </Suspense>
      </div>
    </section>
  );
}
