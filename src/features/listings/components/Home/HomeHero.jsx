import { useNavigate } from 'react-router-dom';
import { formatPrice } from '@/utils/format';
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

function ListingStackCard({ listing }) {
  return (
    <div className="card ticket-notch w-full h-full flex flex-col bg-mint/95 border-[1.5px] border-plum shadow-hard">
      <div className="aspect-[4/3] w-full bg-mint/50 overflow-hidden shrink-0">
        {listing.images?.[0] ? (
          <img
            src={listing.images[0]}
            alt={listing.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-mint font-mono text-xs uppercase tracking-widest text-plum/70">
            Fresh Pin
          </div>
        )}
      </div>
      <div className="perforation" />
      <div className="p-4 flex flex-col justify-between flex-1 text-left">
        <div className="flex items-center justify-between gap-2">
          <span className="price-tag">{formatPrice(listing.price)}</span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-plum/75 truncate">
            {listing.category || 'Campus'}
          </span>
        </div>
        <p className="font-display text-2xl leading-tight text-plum line-clamp-1">
          {listing.title}
        </p>
      </div>
    </div>
  );
}

export default function HomeHero({ activeListingsCount = 0, newestListings = [] }) {
  const navigate = useNavigate();
  const stackCards = newestListings.slice(0, 4).map((l) => ({
    id: l.id,
    content: <ListingStackCard listing={l} />,
  }));

  return (
    <section className="bg-cream py-12 sm:py-16 lg:py-20 overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center w-full">
        {/* Left Column: 7/12 editorial headline */}
        <div className="lg:col-span-7 text-left">
          <p className="eyebrow mb-5 flex items-center gap-2.5">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-mint border-[1.5px] border-plum" />
            Verified student marketplace
          </p>

          <h1 className="font-display text-plum text-[clamp(3.3rem,8.2vw,6.8rem)] leading-[0.92] tracking-[-0.035em] mb-6 max-w-3xl">
            <BlurText text="Buy, sell & swap with students on your" />{' '}
            <span className="highlighter">campus</span>
          </h1>

          <p className="text-[16px] sm:text-[17px] text-plum/85 mb-8 max-w-xl leading-[1.6] flex flex-wrap items-center gap-2">
            <span>Today someone near you is selling</span>
            <RotatingText texts={ROTATING_ITEMS} interval={2400} className="text-[14px]" />
          </p>

          <div className="flex flex-wrap items-center gap-4 mb-9">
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
          </div>

          <div className="flex items-center gap-4 pt-5 border-t-[1.5px] border-dashed border-plum/35 max-w-md">
            <span className="font-mono text-2xl font-medium text-plum leading-none tabular-nums min-w-[2ch]">
              <CountUp to={activeListingsCount} />
            </span>
            <span className="font-sans text-[13px] font-semibold text-plum/75 leading-snug">
              active listings pinned across verified campus accounts right now
            </span>
          </div>
        </div>

        {/* Right Column: 5/12 draggable Stack + CircularText badge (hidden < 768px) */}
        <div className="lg:col-span-5 hidden md:flex justify-center lg:justify-end relative pt-6">
          {stackCards.length >= 2 ? (
            <div className="relative pr-6 pb-4">
              <div className="absolute -top-9 -left-11 z-30 pointer-events-none">
                <CircularText
                  text="VERIFIED STUDENTS • CAMPUS ONLY • "
                  size={108}
                  spinDuration={24}
                />
              </div>
              <Stack
                cards={stackCards}
                onCardClick={(card) => navigate(`/listing/${card.id}`)}
              />
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-plum/65 text-center mt-5">
                Drag top card to browse
              </p>
            </div>
          ) : stackCards.length === 1 ? (
            <div
              onClick={() => navigate(`/listing/${stackCards[0].id}`)}
              className="relative w-full max-w-[330px] h-[340px] cursor-pointer"
            >
              {stackCards[0].content}
            </div>
          ) : (
            <div className="card-solid max-w-sm w-full p-8 text-left ticket-notch">
              <p className="eyebrow mb-3">Fresh notice board</p>
              <p className="font-display text-4xl leading-[0.98] text-plum mb-6">
                Pin the first listing on your campus.
              </p>
              <PremiumButton to="/sell" size="sm">
                Post Now
              </PremiumButton>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
