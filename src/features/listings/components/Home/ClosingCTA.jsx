import { lazy, Suspense } from 'react';
import PremiumButton from '@/components/ui/PremiumButton';

const ShinyText = lazy(() =>
  import('@/components/reactbits/ShinyText/ShinyText')
);

/**
 * Section 7 — Closing CTA on solid plum band.
 * ShinyText used strictly once here. Inverted primary button (mint fill, plum text).
 */
export default function ClosingCTA() {
  return (
    <section className="bg-plum text-cream py-20 sm:py-28 border-t-[1.5px] border-plum">
      <div className="max-w-7xl mx-auto px-4 md:px-6 text-left">
        <p className="font-sans text-[12px] font-bold uppercase tracking-[0.14em] text-cream/70 mb-5">
          Ready to clear your shelf?
        </p>
        <h2 className="font-display text-[clamp(2.75rem,7vw,5.75rem)] leading-[0.95] tracking-[-0.03em] text-cream max-w-4xl mb-10">
          <Suspense fallback="Your campus has a whole market in it.">
            <ShinyText text="Your campus has a whole market in it." />
          </Suspense>
        </h2>
        <div className="flex flex-wrap items-center gap-4">
          <PremiumButton to="/sell" variant="inverted">
            Post your first ad
          </PremiumButton>
        </div>
      </div>
    </section>
  );
}
