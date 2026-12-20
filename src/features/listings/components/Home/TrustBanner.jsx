import { lazy, Suspense } from 'react';
import { GraduationCap, MapPin, MessageCircle } from 'lucide-react';
import AnimatedSection from '@/components/ui/AnimatedSection';

const SpotlightCard = lazy(() =>
  import('@/components/reactbits/SpotlightCard/SpotlightCard')
);

export default function TrustBanner() {
  const trustItems = [
    {
      icon: GraduationCap,
      title: 'Verified Students Only',
      desc: 'Every member verifies with a college email and student ID before posting or messaging.',
    },
    {
      icon: MapPin,
      title: 'Campus-Local Meetups',
      desc: 'See distance to every listing and meet in public spots on campus. No shipping hassle.',
    },
    {
      icon: MessageCircle,
      title: 'Chat In-App',
      desc: 'Message sellers and negotiate offers directly inside Acadkart without exposing your phone number.',
    },
  ];

  return (
    <AnimatedSection className="max-w-7xl mx-auto px-4 md:px-6 pb-20">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {trustItems.map(({ icon: Icon, title, desc }) => {
          const content = (
            <div className="p-6 text-left flex items-start gap-4">
              <div className="w-11 h-11 rounded-[10px] bg-mint text-plum border-[1.5px] border-plum flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <div>
                <h3 className="font-display text-body-lg font-bold text-plum mb-1">{title}</h3>
                <p className="text-body-sm text-plum/75 leading-relaxed">{desc}</p>
              </div>
            </div>
          );

          return (
            <Suspense key={title} fallback={<div className="card">{content}</div>}>
              <SpotlightCard className="card" spotlightColor="rgb(var(--mint) / 0.35)">
                {content}
              </SpotlightCard>
            </Suspense>
          );
        })}
      </div>
    </AnimatedSection>
  );
}
