import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, MapPin, MessageCircle, ShieldCheck, ArrowRight } from 'lucide-react';

const SpotlightCard = lazy(() =>
  import('@/components/reactbits/SpotlightCard/SpotlightCard')
);

/**
 * Section 6 — Trust bento on cream canvas.
 * 4 tiles in an uneven bento grid: mint/30 surface, 1.5px plum border, mint spotlight, plum icon circles.
 */
export default function TrustBanner() {
  const tiles = [
    {
      icon: GraduationCap,
      title: 'Verified students only',
      desc: 'College email plus student ID verification keeps listings strictly within campus communities.',
      span: 'md:col-span-7',
    },
    {
      icon: MapPin,
      title: 'Meet local, see distance',
      desc: 'Distance to every pinned item plus optional safe meetup spots right on the listing.',
      span: 'md:col-span-5',
    },
    {
      icon: MessageCircle,
      title: 'Chat in-app, keep your number private',
      desc: 'Negotiate offers using built-in offer tickets without sharing your personal phone number.',
      span: 'md:col-span-5',
    },
    {
      icon: ShieldCheck,
      title: 'Report & safety center',
      desc: 'One-tap listing and user reporting, clear community rules, and practical daytime meetup tips.',
      span: 'md:col-span-7',
      link: { to: '/safety', label: 'Visit Safety Center' },
    },
  ];

  return (
    <section className="bg-cream py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 md:px-6 text-left">
        <p className="eyebrow mb-3">Built for campus trust</p>
        <h2 className="font-display text-[clamp(2.25rem,5vw,4rem)] leading-[1] tracking-[-0.025em] text-plum mb-10 max-w-2xl">
          Calm, local, and built for <span className="highlighter">students</span>.
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {tiles.map(({ icon: Icon, title, desc, span, link }) => {
            const inner = (
              <div className="p-7 sm:p-8 flex flex-col justify-between h-full min-h-[190px] text-left">
                <div className="w-11 h-11 rounded-full bg-plum text-cream flex items-center justify-center mb-6 shrink-0">
                  <Icon className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <div>
                  <h3 className="font-display text-3xl leading-[1.08] text-plum mb-2">
                    {title}
                  </h3>
                  <p className="text-[15px] text-plum/80 leading-[1.55] max-w-lg">
                    {desc}
                  </p>
                  {link && (
                    <Link to={link.to} className="btn-link mt-4">
                      {link.label}
                      <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                    </Link>
                  )}
                </div>
              </div>
            );

            return (
              <div key={title} className={span}>
                <Suspense fallback={<div className="card h-full">{inner}</div>}>
                  <SpotlightCard
                    className="card h-full"
                    spotlightColor="rgb(var(--mint) / 0.55)"
                  >
                    {inner}
                  </SpotlightCard>
                </Suspense>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
