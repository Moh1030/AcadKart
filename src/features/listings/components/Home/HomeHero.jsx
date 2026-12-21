import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';
import BlurText from '@/components/reactbits/BlurText/BlurText';
import CountUp from '@/components/reactbits/CountUp/CountUp';
import Magnet from '@/components/reactbits/Magnet/Magnet';
import PremiumButton from '@/components/ui/PremiumButton';

const ListingBook = lazy(() => import('@/features/listings/components/Home/ListingBook'));

function BookSkeleton() {
  return (
    <div
      className="w-full max-w-[40rem] lg:max-w-none mx-auto lg:ml-auto"
      style={{ width: 'min(100%, calc((100svh - var(--header-h) - 4rem) * 1.5))' }}
    >
      <div className="hidden sm:block w-full aspect-[3/2] rounded-[18px] bg-mint/40 animate-shimmer" />
      <div className="sm:hidden w-full aspect-[3/4] rounded-[18px] bg-mint/40 animate-shimmer" />
    </div>
  );
}

export default function HomeHero({ activeListingsCount = 0, rentListingsCount = 0 }) {
  const prefersReduced = useReducedMotion();
  const slotRef = useRef(null);
  const [shouldLoadBook, setShouldLoadBook] = useState(
    () => typeof IntersectionObserver === 'undefined'
  );

  // Subtle counter-parallax (±6px) on left column against the book's pointer parallax
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const offsetX = useSpring(rawX, { stiffness: 140, damping: 24 });
  const offsetY = useSpring(rawY, { stiffness: 140, damping: 24 });

  const handleBookParallax = useCallback(
    (nx, ny) => {
      if (prefersReduced) return;
      rawX.set(-nx * 12); // ±6px
      rawY.set(-ny * 12); // ±6px
    },
    [prefersReduced, rawX, rawY]
  );

  useEffect(() => {
    if (shouldLoadBook || !slotRef.current || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoadBook(true);
          obs.disconnect();
        }
      },
      { rootMargin: '120px' }
    );
    obs.observe(slotRef.current);
    return () => obs.disconnect();
  }, [shouldLoadBook]);

  return (
    <section
      className="bg-cream grid items-center lg:min-h-[calc(100svh-var(--header-h))]"
      style={{ paddingBlock: 'clamp(0.75rem, 2vw, 2rem)' }}
    >
      <div
        className="page-container grid grid-cols-1 lg:grid-cols-2 items-center"
        style={{ columnGap: 'clamp(2rem, 5vw, 5rem)', rowGap: 'clamp(1.5rem, 3svh, 2.5rem)' }}
      >
        {/* Left Column — fluid by both width & height so stats stay visible at 1366x768+ */}
        <motion.div
          className="text-left min-w-0 flex flex-col items-start"
          style={{
            gap: 'clamp(0.75rem, 2svh, 1.75rem)',
            x: prefersReduced ? 0 : offsetX,
            y: prefersReduced ? 0 : offsetY,
          }}
        >
          <p className="eyebrow">Verified student marketplace</p>

          <h1
            className="font-display font-semibold not-italic text-plum"
            style={{
              fontSize: 'clamp(2.25rem, min(5vw, 8svh), 5.25rem)',
              lineHeight: 1.04,
              letterSpacing: '-0.04em',
            }}
          >
            <BlurText text="Buy, sell & rent with students on your" />{' '}
            <span className="highlight-bar">campus</span>
          </h1>

          <p
            className="text-plum/80 leading-[1.55] max-w-[38ch]"
            style={{ fontSize: 'clamp(1rem, min(1.4vw, 2.4svh), 1.25rem)' }}
          >
            Textbooks, lab gear, cycles and hostel essentials — passed from seniors to juniors.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Magnet padding={40} strength={3}>
              <PremiumButton to="/search" variant="primary">
                Browse listings
              </PremiumButton>
            </Magnet>
            <Magnet padding={40} strength={3}>
              <PremiumButton to="/sell" variant="secondary">
                Sell or rent out
              </PremiumButton>
            </Magnet>
          </div>

          <div className="flex items-center gap-8 pt-4 border-t border-plum/20 w-full max-w-md">
            <div>
              <span className="font-mono text-2xl font-semibold text-plum leading-none tabular-nums block">
                <CountUp to={activeListingsCount} />
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-plum/70 mt-1 block">
                active listings
              </span>
            </div>
            {rentListingsCount > 0 && (
              <>
                <div className="w-px h-8 bg-plum/20" />
                <div>
                  <span className="font-mono text-2xl font-semibold text-plum leading-none tabular-nums block">
                    <CountUp to={rentListingsCount} />
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-plum/70 mt-1 block">
                    for rent
                  </span>
                </div>
              </>
            )}
          </div>
        </motion.div>

        {/* Right Column — Lazy-loaded realistic 3D open book */}
        <div ref={slotRef} className="w-full min-w-0 flex justify-center lg:justify-end">
          {shouldLoadBook ? (
            <Suspense fallback={<BookSkeleton />}>
              <ListingBook onParallax={handleBookParallax} />
            </Suspense>
          ) : (
            <BookSkeleton />
          )}
        </div>
      </div>
    </section>
  );
}
