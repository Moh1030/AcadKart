import BlurText from '@/components/reactbits/BlurText/BlurText';
import CountUp from '@/components/reactbits/CountUp/CountUp';
import Magnet from '@/components/reactbits/Magnet/Magnet';
import PremiumButton from '@/components/ui/PremiumButton';
import ListingBook from '@/features/listings/components/Home/ListingBook';

export default function HomeHero({ activeListingsCount = 0, rentListingsCount = 0 }) {
  return (
    <section className="bg-cream" style={{ paddingBlock: 'clamp(3rem, 7vw, 6rem)' }}>
      <div
        className="page-container grid grid-cols-1 lg:grid-cols-2 items-center"
        style={{ columnGap: 'clamp(2rem, 5vw, 6rem)', rowGap: 'var(--space-7)' }}
      >
        {/* Left Column (untouched) */}
        <div className="text-left min-w-0">
          <p className="eyebrow mb-4">Verified student marketplace</p>

          <h1
            className="font-display font-semibold not-italic text-plum mb-6"
            style={{
              fontSize: 'clamp(2.5rem, 5.4vw, 5.25rem)',
              lineHeight: 1.04,
              letterSpacing: '-0.04em',
            }}
          >
            <BlurText text="Buy, sell & rent with students on your" />{' '}
            <span className="highlight-bar">campus</span>
          </h1>

          <p className="text-body-lg text-plum/80 mb-8 max-w-[36ch]">
            Textbooks, lab gear, cycles and hostel essentials — passed from seniors to juniors.
          </p>

          <div className="flex flex-wrap items-center gap-3 mb-10">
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

          <div className="flex items-center gap-8 pt-5 border-t border-plum/20">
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
        </div>

        {/* Right Column — Open-book showcase */}
        <div className="w-full min-w-0 flex justify-center lg:justify-end">
          <div className="w-full max-w-[40rem] lg:max-w-none">
            <ListingBook />
          </div>
        </div>
      </div>
    </section>
  );
}
