import { useNavigate } from 'react-router-dom';
import { Plus, ArrowRight, ShieldCheck } from 'lucide-react';
import { formatPrice } from '@/utils/format';

export default function HomeHero({ activeListingsCount, newestListings = [] }) {
  const navigate = useNavigate();
  const preview = newestListings[0];

  return (
    <section className="bg-bg border-b-[1.5px] border-ink py-12 sm:py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center w-full">
        {/* Left Column: Editorial Headline & CTAs */}
        <div className="lg:col-span-7 text-left">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-ink/70 mb-4 flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-mint border border-plum" />
            Campus Notice Board
          </p>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[62px] text-ink font-extrabold tracking-[-0.035em] leading-[1.02] mb-5 max-w-xl">
            Buy &amp; sell across your campus, no noise.
          </h1>

          <p className="text-body-lg text-ink/75 mb-8 max-w-lg leading-relaxed">
            Textbooks, lab gear, cycles, and hostel essentials pinned by verified students near you.
          </p>

          <div className="flex flex-wrap gap-3.5 mb-8">
            <button
              type="button"
              onClick={() => navigate('/sell')}
              className="btn-primary rounded-full px-7 py-3 text-body-sm"
            >
              <Plus className="w-4 h-4" strokeWidth={2.25} />
              Post an Ad
            </button>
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

          <div className="flex items-center gap-5 pt-5 border-t-[1.5px] border-dashed border-ink/30">
            <div>
              <span className="font-mono font-medium text-ink text-2xl block leading-none">
                {activeListingsCount}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-wider text-ink/65 mt-1 block">
                Active listings right now
              </span>
            </div>
            <div className="w-px h-9 bg-ink/25" />
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-mint text-plum border-[1.5px] border-plum font-mono text-[11px] font-medium uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              College ID verified
            </div>
          </div>
        </div>

        {/* Right Column: Static preview card (upgraded to Stack + CircularText in Phase 3) */}
        <div className="lg:col-span-5 hidden lg:block relative">
          {preview ? (
            <div
              onClick={() => navigate(`/listing/${preview.id}`)}
              className="relative max-w-sm ml-auto cursor-pointer group"
              style={{ transform: 'rotate(1.5deg)' }}
            >
              <span
                aria-hidden="true"
                className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 w-4 h-4 rounded-full bg-plum border-[1.5px] border-cream shadow-hard-sm"
              />
              <div className="card ticket-notch">
                <div className="aspect-[4/3] bg-ink/5 overflow-hidden">
                  {preview.images?.[0] ? (
                    <img
                      src={preview.images[0]}
                      alt={preview.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-mint/25 font-mono text-xs uppercase text-ink/60">
                      Fresh Post
                    </div>
                  )}
                </div>
                <div className="perforation" />
                <div className="p-4 text-left">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="price-tag">{formatPrice(preview.price)}</span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-ink/60">
                      Latest pin
                    </span>
                  </div>
                  <p className="font-display font-bold text-lg text-ink line-clamp-1">
                    {preview.title}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="card max-w-sm ml-auto p-8 text-left ticket-notch">
              <p className="font-mono text-xs uppercase tracking-widest text-ink/60 mb-2">
                Board empty
              </p>
              <p className="font-display text-2xl font-bold text-ink leading-tight mb-4">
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
