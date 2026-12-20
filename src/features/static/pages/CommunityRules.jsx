import { lazy, Suspense } from 'react';
import { Shield, Users, Eye, AlertTriangle, Heart, Scale } from 'lucide-react';
import { PageHeader } from '@/components/layout/Breadcrumbs';

const ScrollReveal = lazy(() =>
  import('@/components/reactbits/ScrollReveal/ScrollReveal')
);

const rules = [
  {
    icon: Users,
    title: 'Be a Real Student',
    desc: 'Only verified college students with a valid college email and ID may use Acadkart. Creating fake accounts or impersonating other students is strictly prohibited.',
  },
  {
    icon: Shield,
    title: 'No Prohibited Items',
    desc: 'Do not list illegal items, weapons, drugs, alcohol, tobacco, counterfeit goods, or any item that violates campus policies or local laws.',
  },
  {
    icon: Eye,
    title: 'Honest Listings Only',
    desc: 'Describe items accurately. Use real photos of the actual item being sold. Do not use stock images or misrepresent the condition, origin, or features of your item.',
  },
  {
    icon: Scale,
    title: 'Fair Pricing',
    desc: 'Price your items fairly and honestly. Do not engage in price manipulation, scalping, or creating artificial demand. Price gouging for essential items is not tolerated.',
  },
  {
    icon: Heart,
    title: 'Respect Everyone',
    desc: 'Treat all users with respect. No harassment, discrimination, hate speech, or abusive language in listings, chat, or any interaction on the platform.',
  },
  {
    icon: AlertTriangle,
    title: 'No Spam or Scams',
    desc: 'Do not post duplicate listings, spam, or fraudulent ads. Do not attempt to redirect users to external platforms or payment methods that bypass Acadkart safety measures.',
  },
];

const consequences = [
  'First violation: Listing removed and warning issued',
  'Second violation: Account restricted for 7 days',
  'Third violation: Account suspended for 30 days',
  'Severe violations (scams, illegal items): Permanent ban',
];

export default function CommunityRules() {
  return (
    <div className="max-w-4xl mx-auto px-4 md:px-12 py-6 text-left">
      <PageHeader
        title="Community Rules"
        subtitle="Guidelines that keep Acadkart safe and fair for everyone"
      />

      {/* Intro */}
      <div className="card p-6 mb-8 bg-mint/30 border border-plum/40 rounded-2xl shadow-xs">
        <p className="text-body-sm text-plum/70 leading-relaxed">
          Acadkart is a community of verified college students buying and selling with each other. These rules exist to keep the platform safe, fair, and useful for everyone. By using Acadkart, you agree to follow these rules.
        </p>
      </div>

      <Suspense fallback={null}>
        <ScrollReveal>
          <div className="space-y-4 mb-8">
            {rules.map((rule, i) => (
              <div key={i} className="card p-5 flex items-start gap-4">
                <div className="shrink-0">
                  <div className="w-10 h-10 rounded-[10px] bg-mint text-plum border-[1.5px] border-plum flex items-center justify-center">
                    <rule.icon className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-6 h-6 rounded-full bg-plum text-cream font-mono text-[11px] font-medium flex items-center justify-center shrink-0">
                      {i + 1}
                    </span>
                    <h2 className="font-display text-body-lg font-bold text-plum">{rule.title}</h2>
                  </div>
                  <p className="text-body-xs text-plum/75 leading-relaxed">{rule.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </Suspense>

      {/* Consequences */}
      <section className="mb-8">
        <h2 className="font-display text-2xl font-bold text-plum mb-4">What Happens If Rules Are Broken</h2>
        <div className="card p-6 border border-plum/20 rounded-2xl shadow-xs">
          <div className="space-y-3">
            {consequences.map((c, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-body-xs font-bold ${
                  i === consequences.length - 1 ? 'bg-plum/12 text-plum' : 'bg-plum/5 text-plum'
                }`}>
                  {i + 1}
                </div>
                <p className="text-body-sm text-plum pt-0.5 font-medium">{c}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Report CTA */}
      <div className="card p-8 text-center border border-plum/20 rounded-2xl shadow-xs">
        <Shield className="w-10 h-10 text-plum mx-auto mb-3" />
        <h2 className="font-display text-body-lg font-bold text-plum mb-1">See a rule being broken?</h2>
        <p className="text-body-sm text-plum/70 mb-6">
          Report listings or users that violate our community rules
        </p>
        <a href="/safety" className="btn-primary rounded-xl px-6">Go to Safety Center</a>
      </div>
    </div>
  );
}
