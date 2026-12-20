import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { formatListingPrice } from '@/utils/format';
import BlurText from '@/components/reactbits/BlurText/BlurText';
import CountUp from '@/components/reactbits/CountUp/CountUp';
import Magnet from '@/components/reactbits/Magnet/Magnet';
import PremiumButton from '@/components/ui/PremiumButton';
import ListingImage from '@/components/ui/ListingImage';

export default function HomeHero({ activeListingsCount = 0, rentListingsCount = 0, newestListings = [] }) {
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();
  const first = newestListings[0];
  const second = newestListings[1];

  const tileAnim = (delay) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.38, delay, ease: [0.22, 1, 0.36, 1] },
        };

  return (
    <section className="bg-cream" style={{ paddingBlock: 'clamp(3rem, 7vw, 7rem)' }}>
      <div
        className="page-container grid grid-cols-1 lg:grid-cols-2 items-center"
        style={{ columnGap: 'clamp(2rem, 5vw, 6rem)', rowGap: 'var(--space-7)' }}
      >
        {/* Left Column */}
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

        {/* Right Column — Calm 2-row bento of real data */}
        <div
          className="w-full max-w-[38rem] lg:ml-auto grid grid-cols-2 grid-rows-2 gap-3"
          style={{ aspectRatio: '1 / 1.05' }}
        >
          {/* Big tile spanning 2 rows (newest listing) */}
          <motion.div {...tileAnim(0)} className="row-span-2 min-h-0 min-w-0">
            {first ? (
              <Link
                to={`/listing/${first.id}`}
                className="relative block w-full h-full rounded-[14px] border border-plum/25 bg-mint overflow-hidden group"
              >
                <ListingImage
                  src={first.images?.[0]}
                  alt={first.title}
                  category={first.category}
                  title={first.title}
                  imgClassName="transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute bottom-0 inset-x-0 bg-plum text-cream p-4 text-left">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-mono text-xs font-medium text-cream">
                      {formatListingPrice(first)}
                    </span>
                    {first.listingType === 'rent' && (
                      <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-mint text-plum">
                        For rent
                      </span>
                    )}
                  </div>
                  <p className="font-sans text-sm font-medium text-cream line-clamp-1">
                    {first.title}
                  </p>
                </div>
              </Link>
            ) : (
              <div className="w-full h-full rounded-[14px] border border-plum/25 bg-mint p-6 flex flex-col justify-between text-left">
                <p className="eyebrow">Fresh board</p>
                <p className="font-display text-2xl font-semibold text-plum leading-snug">
                  Pin the first item on your campus.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/sell')}
                  className="btn-link self-start"
                >
                  Post now
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>
            )}
          </motion.div>

          {/* Top-right tile (2nd newest listing) */}
          <motion.div {...tileAnim(0.06)} className="min-h-0 min-w-0">
            {second ? (
              <Link
                to={`/listing/${second.id}`}
                className="relative block w-full h-full rounded-[14px] border border-plum/25 bg-mint overflow-hidden group"
              >
                <ListingImage
                  src={second.images?.[0]}
                  alt={second.title}
                  category={second.category}
                  title={second.title}
                  imgClassName="transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <span className="absolute bottom-2.5 left-2.5 font-mono text-xs font-medium px-2.5 py-1 rounded-full bg-plum text-cream">
                  {formatListingPrice(second)}
                </span>
              </Link>
            ) : (
              <Link
                to="/search?category=Textbooks"
                className="w-full h-full rounded-[14px] border border-plum/25 bg-mint/30 p-5 flex flex-col justify-between text-left hover:bg-mint/50 transition-colors"
              >
                <span className="eyebrow">Category</span>
                <span className="font-sans text-lg font-semibold text-plum flex items-center justify-between">
                  Textbooks
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </span>
              </Link>
            )}
          </motion.div>

          {/* Bottom-right split tile */}
          <motion.div
            {...tileAnim(0.12)}
            className="min-h-0 min-w-0 rounded-[14px] border border-plum/25 overflow-hidden grid grid-rows-2"
          >
            <Link
              to="/search?type=rent"
              className="bg-plum text-cream px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-plum/92 transition-colors group"
            >
              <span className="font-sans text-sm font-semibold leading-snug">
                Rent instead of buying
              </span>
              <ArrowRight
                className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-1"
                strokeWidth={1.75}
              />
            </Link>
            <Link
              to="/sell"
              className="bg-mint text-plum px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-mint/85 transition-colors group"
            >
              <span className="font-sans text-sm font-semibold leading-snug">
                Sell in 2 minutes
              </span>
              <ArrowRight
                className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-1"
                strokeWidth={1.75}
              />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
