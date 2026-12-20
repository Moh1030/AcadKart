import { lazy, Suspense } from 'react';
import { GraduationCap, MapPin, MessageCircle } from 'lucide-react';

const SpotlightCard = lazy(() =>
  import('@/components/reactbits/SpotlightCard/SpotlightCard')
);

const TILES = [
  {
    icon: GraduationCap,
    title: 'Verified students only',
    desc: 'College email and student ID verification keep every trade within campus.',
  },
  {
    icon: MapPin,
    title: 'Meet local, see distance',
    desc: 'See how far away each item is and pick a public daytime campus meetup spot.',
  },
  {
    icon: MessageCircle,
    title: 'Private in-app chat',
    desc: 'Negotiate offers and confirm details inside the app without sharing your number.',
  },
];

export default function TrustBanner() {
  return (
    <section className="bg-cream border-t border-plum/15 section-pad">
      <div className="page-container text-left">
        <p className="eyebrow mb-3">Why students trust it</p>
        <h2
          className="font-display font-semibold text-plum mb-10"
          style={{
            fontSize: 'clamp(1.75rem, 3.2vw, 3rem)',
            lineHeight: 1.1,
            letterSpacing: '-0.03em',
          }}
        >
          Built for campus safety
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {TILES.map(({ icon: Icon, title, desc }) => {
            const inner = (
              <div className="p-7 text-left space-y-4">
                <Icon className="w-6 h-6 text-plum" strokeWidth={1.75} />
                <div>
                  <h3 className="font-sans text-lg font-semibold text-plum mb-1.5">
                    {title}
                  </h3>
                  <p className="text-[15px] text-plum/75 leading-relaxed">{desc}</p>
                </div>
              </div>
            );

            return (
              <Suspense key={title} fallback={<div className="card">{inner}</div>}>
                <SpotlightCard
                  className="card"
                  spotlightColor="rgb(var(--mint) / 0.45)"
                >
                  {inner}
                </SpotlightCard>
              </Suspense>
            );
          })}
        </div>
      </div>
    </section>
  );
}
