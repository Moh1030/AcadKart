import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { formatPrice, formatTimeAgo } from '@/utils/format';
import BlurText from '@/components/reactbits/BlurText/BlurText';
import RotatingText from '@/components/reactbits/RotatingText/RotatingText';
import CountUp from '@/components/reactbits/CountUp/CountUp';
import Stack from '@/components/reactbits/Stack/Stack';
import CircularText from '@/components/reactbits/CircularText/CircularText';
import Magnet from '@/components/reactbits/Magnet/Magnet';
import PremiumButton from '@/components/ui/PremiumButton';

const ROTATING_ITEMS = [
  'textbooks',
  'cycles',
  'laptops',
  'hostel essentials',
  'lab coats',
];

function OpaqueListingCard({ listing, isTop }) {
  // Back cards stay completely solid blank mint so no ghost text bleeds through
  if (!isTop) {
    return (
      <div className="w-full h-full rounded-[14px] ticket-notch bg-mint border-[1.5px] border-plum shadow-[6px_6px_0_rgb(var(--plum)/0.9)]" />
    );
  }

  return (
    <div className="w-full h-full rounded-[14px] ticket-notch flex flex-col bg-mint border-[1.5px] border-plum shadow-[6px_6px_0_rgb(var(--plum)/0.9)] overflow-hidden">
      <div className="relative flex-1 min-h-0 bg-mint overflow-hidden">
        {listing.images?.[0] ? (
          <img
            src={listing.images[0]}
            alt={listing.title}
            className="w-full h-full object-cover mix-blend-multiply"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-mint font-mono text-xs uppercase tracking-widest text-plum/70">
            Fresh Pin
          </div>
        )}
      </div>
      <div className="perforation shrink-0" />
      <div className="p-5 bg-mint text-left shrink-0 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="price-tag">{formatPrice(listing.price)}</span>
          <span className="font-mono text-[11px] uppercase tracking-wider text-plum/80 truncate">
            {listing.category || 'Campus'}
          </span>
        </div>
        <p className="font-display text-3xl leading-[1.05] text-plum line-clamp-1">
          {listing.title}
        </p>
      </div>
    </div>
  );
}

function JustListedTicker({ listings }) {
  const prefersReduced = useReducedMotion();
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (prefersReduced || listings.length < 2) return undefined;
    const id = setInterval(() => {
      setIdx((i) => (i + 1) % listings.length);
    }, 4000);
    return () => clearInterval(id);
  }, [prefersReduced, listings.length]);

  if (listings.length === 0) return null;
  const item = listings[idx % listings.length];
  const label = `just listed · ${formatPrice(item.price)} · ${(item.title || 'item').toLowerCase()} · ${formatTimeAgo(item.createdAt)}`;

  return (
    <div
      className="absolute -top-5 -left-4 sm:-left-8 z-40 max-w-[85%] bg-plum text-cream border-[1.5px] border-plum shadow-hard-sm rounded-[10px] px-3.5 py-2 font-mono text-[11px] leading-tight overflow-hidden"
      style={{ transform: 'rotate(-3deg)' }}
    >
      {prefersReduced ? (
        <span className="block truncate">{label}</span>
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={item.id}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -10, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="block truncate"
          >
            {label}
          </motion.span>
        </AnimatePresence>
      )}
    </div>
  );
}

function ChatStickers() {
  return (
    <div
      aria-hidden="true"
      className="absolute -bottom-4 -left-4 sm:-left-10 z-40 flex flex-col gap-1.5 pointer-events-none"
      style={{ transform: 'rotate(2deg)' }}
    >
      <div className="relative self-start bg-mint text-plum border-[1.5px] border-plum shadow-hard-sm rounded-[14px] rounded-bl-[2px] px-3.5 py-1.5 font-sans text-xs font-bold whitespace-nowrap">
        is this still available?
      </div>
      <div className="relative self-end ml-6 bg-plum text-cream border-[1.5px] border-plum shadow-hard-sm rounded-[14px] rounded-br-[2px] px-3.5 py-1.5 font-sans text-xs font-bold whitespace-nowrap">
        yes! library gate, 5pm
      </div>
    </div>
  );
}

export default function HomeHero({ activeListingsCount = 0, newestListings = [] }) {
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();
  const stackCards = newestListings.slice(0, 4).map((l) => ({
    id: l.id,
    render: (isTop) => <OpaqueListingCard listing={l} isTop={isTop} />,
  }));
  const tickerItems = newestListings.slice(0, 5);

  const reveal = (delay) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] },
        };

  return (
    <section
      className="bg-cream flex items-center overflow-x-clip lg:min-h-[calc(100svh-var(--header-h))]"
      style={{ paddingBlock: 'clamp(2rem, 5vw, 5.5rem)' }}
    >
      <div
        className="page-container grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] items-center w-full"
        style={{ columnGap: 'clamp(2rem, 5vw, 7rem)', rowGap: '3rem' }}
      >
        {/* Left Column — uses full fluid column, NO max-w-* cap */}
        <div className="text-left min-w-0">
          <motion.p {...reveal(0)} className="eyebrow mb-5 flex items-center gap-2.5">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-mint border-[1.5px] border-plum" />
            Verified student marketplace
          </motion.p>

          <h1
            className="font-display not-italic text-plum mb-6"
            style={{
              fontSize: 'clamp(3.25rem, 7.6vw, 9rem)',
              lineHeight: 0.92,
              letterSpacing: '-0.035em',
            }}
          >
            <BlurText text="Buy, sell & swap with students on your" />{' '}
            <span className="relative inline-block px-[0.12em] not-italic z-0">
              <span
                aria-hidden="true"
                className="absolute inset-x-[-0.04em] inset-y-[0.06em] bg-mint rounded-[3px] -z-10"
                style={{ transform: 'skewX(-6deg)' }}
              />
              campus
            </span>
          </h1>

          <motion.p
            {...reveal(0.08)}
            className="text-plum/85 mb-8 leading-[1.55] flex flex-wrap items-center gap-2"
            style={{
              fontSize: 'clamp(1.05rem, 0.9rem + 0.5vw, 1.45rem)',
              maxWidth: '34ch',
            }}
          >
            <span>Today someone near you is selling</span>
            <RotatingText texts={ROTATING_ITEMS} interval={2400} className="text-[0.82em]" />
          </motion.p>

          <motion.div {...reveal(0.16)} className="flex flex-wrap items-center gap-4 mb-10">
            <Magnet padding={40} strength={3}>
              <PremiumButton to="/sell" variant="primary">
                Post an Ad
              </PremiumButton>
            </Magnet>
            <PremiumButton
              variant="secondary"
              onClick={() => {
                const el = document.getElementById('recent-listings');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Explore listings
            </PremiumButton>
          </motion.div>

          <motion.div
            {...reveal(0.24)}
            className="flex items-center justify-between gap-4 pt-5 border-t-[1.5px] border-dashed border-plum/40 w-full flex-wrap"
          >
            <div className="flex items-center gap-3.5">
              <span className="font-mono text-2xl font-medium text-plum leading-none tabular-nums min-w-[2ch]">
                <CountUp to={activeListingsCount} />
              </span>
              <span className="font-sans text-[13px] font-semibold text-plum/80 leading-snug">
                active listings pinned right now
              </span>
            </div>
            <span className="chip badge-verified font-mono text-[11px] uppercase tracking-wider">
              college ID verified
            </span>
          </motion.div>
        </div>

        {/* Right Column — Notice Board Collage */}
        <motion.div
          {...reveal(0.16)}
          className="flex flex-col items-center lg:items-end justify-center min-w-0 pt-6 pb-6"
        >
          <div
            className="relative max-w-[520px] lg:max-w-none w-full"
            style={{ width: 'min(100%, clamp(20rem, 34vw, 38rem))', aspectRatio: '4 / 5' }}
          >
            {/* Live "just listed" plum ticker overlapping top-left */}
            {tickerItems.length > 0 && <JustListedTicker listings={tickerItems} />}

            {/* Main opaque Stack or static single card */}
            {stackCards.length >= 2 ? (
              <Stack
                cards={stackCards}
                onCardClick={(card) => navigate(`/listing/${card.id}`)}
              />
            ) : stackCards.length === 1 ? (
              <div
                onClick={() => navigate(`/listing/${stackCards[0].id}`)}
                className="w-full h-full cursor-pointer"
              >
                {stackCards[0].render(true)}
              </div>
            ) : (
              <div className="w-full h-full rounded-[14px] ticket-notch bg-mint border-[1.5px] border-plum shadow-[6px_6px_0_rgb(var(--plum)/0.9)] p-8 flex flex-col justify-between text-left">
                <p className="eyebrow">Fresh notice board</p>
                <p className="font-display text-4xl sm:text-5xl leading-[0.96] text-plum">
                  Pin the first listing on your campus.
                </p>
                <PremiumButton to="/sell" size="sm">
                  Post Now
                </PremiumButton>
              </div>
            )}

            {/* Decorative chat sticker pair bottom-left */}
            <ChatStickers />

            {/* Enlarged CircularText badge overlapping bottom-right */}
            <div className="absolute -bottom-8 -right-4 sm:-right-8 z-40 pointer-events-none">
              <CircularText
                text="VERIFIED STUDENTS • CAMPUS ONLY • "
                size={140}
                spinDuration={24}
                className="!w-[clamp(7rem,11vw,11rem)] !h-[clamp(7rem,11vw,11rem)]"
              />
            </div>
          </div>

          {stackCards.length >= 2 && (
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-plum/65 mt-12">
              drag the top card
            </p>
          )}
        </motion.div>
      </div>
    </section>
  );
}
