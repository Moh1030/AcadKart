import { useNavigate } from 'react-router-dom';
import { Plus, ArrowRight, ShieldCheck } from 'lucide-react';
import { formatPrice } from '@/utils/format';
import BlurText from '@/components/reactbits/BlurText/BlurText';
import CountUp from '@/components/reactbits/CountUp/CountUp';
import Stack from '@/components/reactbits/Stack/Stack';
import CircularText from '@/components/reactbits/CircularText/CircularText';
import Magnet from '@/components/reactbits/Magnet/Magnet';

function ListingStackCard({ listing }) {
  return (
    <div className="card ticket-notch w-full h-full flex flex-col border-[1.5px] border-plum shadow-hard">
      <div className="aspect-[4/3] w-full bg-plum/5 overflow-hidden shrink-0">
        {listing.images?.[0] ? (
          <img
            src={listing.images[0]}
            alt={listing.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-mint/25 font-mono text-xs uppercase text-plum/60">
            Fresh Post
          </div>
        )}
      </div>
      <div className="perforation" />
      <div className="p-4 flex flex-col justify-between flex-1 text-left">
        <div className="flex items-center justify-between gap-2">
          <span className="price-tag">{formatPrice(listing.price)}</span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-plum/60 truncate">
            {listing.category || 'Campus'}
          </span>
        </div>
        <p className="font-display font-bold text-lg text-plum line-clamp-1">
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
    <section className="bg-cream border-b-[1.5px] border-plum py-12 sm:py-16 lg:py-20 overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center w-full">
        {/* Left Column: Editorial Headline & CTAs */}
        <div className="lg:col-span-7 text-left">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-plum/70 mb-4 flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-mint border border-plum" />
            Campus Notice Board
          </p>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[62px] text-plum font-extrabold tracking-[-0.035em] leading-[1.02] mb-5 max-w-xl">
            <BlurText text="Buy & sell across your campus, no noise." />
          </h1>

          <p className="text-body-lg text-plum/75 mb-8 max-w-lg leading-relaxed">
            Textbooks, lab gear, cycles, and hostel essentials pinned by verified students near you.
          </p>

          <div className="flex flex-wrap gap-3.5 mb-8">
            <Magnet>
              <button
                type="button"
                onClick={() => navigate('/sell')}
                className="btn-primary rounded-full px-7 py-3 text-body-sm"
              >
                <Plus className="w-4 h-4" strokeWidth={2.25} />
                Post an Ad
              </button>
            </Magnet>
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById('recent-listings');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="btn-secondary rounded-full px-7 py-3 text-body-sm"
            >
              Browse Board
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>

          <div className="flex items-center gap-5 pt-5 border-t-[1.5px] border-dashed border-plum/30">
            <div>
              <span className="font-mono font-medium text-plum text-2xl block leading-none min-w-[2ch]">
                <CountUp to={activeListingsCount} />
              </span>
              <span className="font-mono text-[11px] uppercase tracking-wider text-plum/65 mt-1 block">
                Active listings right now
              </span>
            </div>
            <div className="w-px h-9 bg-plum/25" />
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-mint text-plum border-[1.5px] border-plum font-mono text-[11px] font-medium uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              College ID verified
            </div>
          </div>
        </div>

        {/* Right Column: Swipeable Stack of 4 newest listings + CircularText badge */}
        <div className="lg:col-span-5 hidden md:flex justify-center lg:justify-end relative pt-4">
          {stackCards.length >= 2 ? (
            <div className="relative pr-6 pb-4">
              <div className="absolute -top-8 -left-10 z-30 pointer-events-none">
                <CircularText
                  text="VERIFIED STUDENTS • CAMPUS ONLY • "
                  size={104}
                  spinDuration={24}
                />
              </div>
              <Stack
                cards={stackCards}
                onCardClick={(card) => navigate(`/listing/${card.id}`)}
              />
              <p className="font-mono text-[10px] uppercase tracking-widest text-plum/60 text-center mt-5">
                Drag top card to flip stack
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
            <div className="card max-w-sm w-full p-8 text-left ticket-notch">
              <p className="font-mono text-xs uppercase tracking-widest text-plum/60 mb-2">
                Board empty
              </p>
              <p className="font-display text-2xl font-bold text-plum leading-tight mb-4">
                Pin the first listing for your campus.
              </p>
              <button
                type="button"
                onClick={() => navigate('/sell')}
                className="btn-primary rounded-full text-body-sm"
              >
                Post Now
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
