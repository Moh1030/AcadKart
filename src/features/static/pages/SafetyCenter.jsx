import { lazy, Suspense } from 'react';
import { Shield, MapPin, Users, Eye, AlertTriangle, Phone, MessageSquare } from 'lucide-react';
import { PageHeader } from '@/components/layout/Breadcrumbs';

const ScrollReveal = lazy(() =>
  import('@/components/reactbits/ScrollReveal/ScrollReveal')
);

const safetyTips = [
  {
    icon: MapPin,
    title: 'Meet in Public Places',
    desc: 'Always meet buyers/sellers in well-lit, public campus locations like the library, cafeteria, or main gate. Never meet at someone\'s dorm room or an isolated area.',
  },
  {
    icon: Users,
    title: 'Bring a Friend',
    desc: 'When meeting for the first time, bring a friend along. There\'s safety in numbers, and it makes the transaction smoother.',
  },
  {
    icon: Eye,
    title: 'Inspect Before You Pay',
    desc: 'Always inspect the item thoroughly before handing over money. Test electronics, check for damage, and make sure everything works as described.',
  },
  {
    icon: Shield,
    title: 'Use Acadkart Chat',
    desc: 'Keep all communication within the Acadkart chat. Don\'t share your phone number or personal details until you feel comfortable.',
  },
  {
    icon: AlertTriangle,
    title: 'Trust Your Instincts',
    desc: 'If something feels off — too good to be true, pushy seller, or unusual requests — walk away. There will always be another listing.',
  },
  {
    icon: Phone,
    title: 'Have Emergency Contacts Ready',
    desc: 'Save campus security and emergency numbers in your phone. Share your meeting location with a friend before you go.',
  },
];

const reportingSteps = [
  { step: 1, title: 'Open the listing or chat', desc: 'Navigate to the listing or conversation you want to report.' },
  { step: 2, title: 'Tap the flag/report icon', desc: 'Click the "Report" button on the listing or the "..." menu in chat.' },
  { step: 3, title: 'Select a reason', desc: 'Choose the reason that best describes the issue — scam, harassment, fake listing, etc.' },
  { step: 4, title: 'Add details', desc: 'Provide any additional context or screenshots that help us understand the situation.' },
  { step: 5, title: 'Submit', desc: 'Our team reviews reports within 24 hours and takes appropriate action.' },
];

export default function SafetyCenter() {
  return (
    <div className="max-w-4xl mx-auto px-4 md:px-12 py-6 text-left">
      <PageHeader
        title="Safety Center"
        subtitle="Stay safe while buying and selling on campus"
      />

      {/* Hero banner */}
      <div className="card p-6 mb-8 bg-mint/30 border border-plum/40 rounded-2xl shadow-xs">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-[10px] bg-plum text-cream border-[1.5px] border-plum flex items-center justify-center shrink-0">
            <Shield className="w-6 h-6" strokeWidth={1.75} />
          </div>
          <div>
            <h2 className="font-display text-body-lg font-bold text-plum mb-1">Your safety is our priority</h2>
            <p className="text-body-sm text-plum/70 leading-relaxed">
              Acadkart is designed for verified college students only. Follow these guidelines to ensure safe and pleasant transactions.
            </p>
          </div>
        </div>
      </div>

      <Suspense fallback={null}>
        <ScrollReveal>
          <section className="mb-8">
            <h2 className="font-display text-2xl font-bold text-plum mb-4">Safety Tips for Meetups</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {safetyTips.map((tip) => (
                <div key={tip.title} className="card p-5 flex items-start gap-3">
                  <div className="w-10 h-10 rounded-[10px] bg-mint text-plum border-[1.5px] border-plum flex items-center justify-center shrink-0">
                    <tip.icon className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <div>
                    <h3 className="font-display text-body-sm font-bold text-plum mb-1">{tip.title}</h3>
                    <p className="text-body-xs text-plum/75 leading-relaxed">{tip.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </ScrollReveal>
      </Suspense>

      {/* Reporting flow */}
      <section className="mb-8">
        <h2 className="font-display text-2xl font-bold text-plum mb-4">How to Report a Problem</h2>
        <div className="card p-6 border border-plum/20 rounded-2xl shadow-xs">
          <div className="space-y-4">
            {reportingSteps.map((rs) => (
              <div key={rs.step} className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-plum text-cream flex items-center justify-center text-body-xs font-bold shrink-0">
                  {rs.step}
                </div>
                <div>
                  <h3 className="font-display text-body-sm font-bold text-plum">{rs.title}</h3>
                  <p className="text-body-xs text-plum/70 leading-relaxed">{rs.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Red flags */}
      <section className="mb-8">
        <h2 className="font-display text-2xl font-bold text-plum mb-4">Watch Out For These Red Flags</h2>
        <div className="card p-5 bg-plum/12 border border-plum rounded-2xl shadow-xs">
          <ul className="space-y-2.5">
            {[
              'Requests to pay via wire transfer, gift cards, or crypto',
              'Sellers who refuse to meet in person',
              'Listings with stock photos only and no real images',
              'Prices significantly below market value',
              'Pressure to complete the transaction quickly',
              'Requests for personal financial information',
            ].map((flag) => (
              <li key={flag} className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-plum shrink-0 mt-0.5" />
                <span className="text-body-xs font-medium text-plum">{flag}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Contact */}
      <section>
        <div className="card p-8 text-center border border-plum/20 rounded-2xl shadow-xs">
          <MessageSquare className="w-10 h-10 text-plum mx-auto mb-3" />
          <h2 className="font-display text-body-lg font-bold text-plum mb-1">Need to report something urgent?</h2>
          <p className="text-body-sm text-plum/70 mb-6">
            Our safety team is available 24/7 to help with any concerns
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button className="btn-primary rounded-xl px-6">Contact Safety Team</button>
            <button className="btn-secondary rounded-xl px-6">Call Campus Security</button>
          </div>
        </div>
      </section>
    </div>
  );
}
