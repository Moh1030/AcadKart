import { Shield, Users, Eye, AlertTriangle, Heart, Scale } from 'lucide-react';
import { PageHeader } from '@/components/layout/Breadcrumbs';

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
    <div className="max-w-4xl mx-auto px-4 md:px-12 py-6">
      <PageHeader
        title="Community Rules"
        subtitle="Guidelines that keep Acadkart safe and fair for everyone"
      />

      {/* Intro */}
      <div className="card p-6 mb-8 bg-gradient-to-r from-primary/5 to-surface-container-low">
        <p className="text-body-lg text-on-surface-variant leading-relaxed">
          Acadkart is a community of verified college students buying and selling with each other. These rules exist to keep the platform safe, fair, and useful for everyone. By using Acadkart, you agree to follow these rules.
        </p>
      </div>

      {/* Rules */}
      <div className="space-y-4 mb-8">
        {rules.map((rule, i) => (
          <div key={i} className="card p-4 flex items-start gap-4">
            <div className="shrink-0">
              <div className="w-10 h-10 rounded-btn bg-primary/10 flex items-center justify-center">
                <rule.icon className="w-5 h-5 text-primary" />
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="w-6 h-6 rounded-full bg-surface-container text-on-surface-variant text-body-sm font-bold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <h2 className="text-body-lg font-semibold text-on-surface">{rule.title}</h2>
              </div>
              <p className="text-body-lg text-on-surface-variant leading-relaxed">{rule.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Consequences */}
      <section className="mb-8">
        <h2 className="text-headline-lg text-on-surface mb-4">What Happens If Rules Are Broken</h2>
        <div className="card p-6">
          <div className="space-y-3">
            {consequences.map((c, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-body-sm font-bold ${
                  i === consequences.length - 1 ? 'bg-error/10 text-error' : 'bg-surface-container text-on-surface-variant'
                }`}>
                  {i + 1}
                </div>
                <p className="text-body-lg text-on-surface pt-0.5">{c}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Report CTA */}
      <div className="card p-6 text-center">
        <Shield className="w-10 h-10 text-primary mx-auto mb-3" />
        <h2 className="text-body-lg font-semibold text-on-surface mb-1">See a rule being broken?</h2>
        <p className="text-body-sm text-on-surface-variant mb-4">
          Report listings or users that violate our community rules
        </p>
        <a href="/safety" className="btn-primary">Go to Safety Center</a>
      </div>
    </div>
  );
}
