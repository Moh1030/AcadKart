import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { Store, Target, Heart, Shield, TrendingUp } from 'lucide-react';
import { PageHeader } from '@/components/layout/Breadcrumbs';

const ScrollReveal = lazy(() =>
  import('@/components/reactbits/ScrollReveal/ScrollReveal')
);

const values = [
  {
    icon: Heart,
    title: 'Student-First',
    desc: 'Every feature is designed with students in mind — from college email verification to campus-local meetups.',
  },
  {
    icon: Shield,
    title: 'Safety Built-In',
    desc: 'Verified profiles, in-app chat, and safe meetup spots keep exchanges grounded and transparent.',
  },
  {
    icon: TrendingUp,
    title: 'Sustainable',
    desc: 'Passing textbooks, gear, and furniture to the next batch cuts waste and lowers college costs.',
  },
];

const team = [
  {
    name: 'Mohit Kumar Agarwal',
    role: 'Founder & Designer',
  },
];

export default function AboutUs() {
  return (
    <div className="max-w-4xl mx-auto px-4 md:px-12 py-6 text-left">
      <PageHeader title="About Acadkart" subtitle="Our mission, our story, our team" />

      <Suspense fallback={null}>
        <ScrollReveal>
          <section className="card p-8 mb-8 bg-mint/30">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-[10px] bg-plum text-cream border-[1.5px] border-plum flex items-center justify-center shrink-0">
                <Target className="w-6 h-6" strokeWidth={1.75} />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-plum mb-2">Our Mission</h2>
                <p className="text-body-sm text-plum/80 leading-relaxed">
                  To create a safe, trusted, and student-friendly notice board where college students can buy and sell with confidence. Campus communities deserve better than scattered group chats — they deserve a calm, verified board built specifically for them.
                </p>
              </div>
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal delay={0.05}>
          <section className="mb-8">
            <h2 className="font-display text-2xl font-bold text-plum mb-4">Our Story</h2>
            <div className="card p-6 md:p-8">
              <div className="space-y-4 text-body-sm text-plum/80 leading-relaxed">
                <p>
                  Acadkart was conceptualized in 2025 from a simple observation: buying and selling textbooks, electronics, and furniture through noisy WhatsApp groups and anonymous posts is exhausting and risky.
                </p>
                <p>
                  So we built a verified peer-to-peer college marketplace requiring student verification, showing how far away each listing is, and keeping offers and conversations inside one app.
                </p>
              </div>
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal delay={0.08}>
          <section className="mb-8">
            <h2 className="font-display text-2xl font-bold text-plum mb-4">What We Value</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {values.map((v) => (
                <div key={v.title} className="card p-5">
                  <div className="w-10 h-10 rounded-[10px] bg-mint text-plum border-[1.5px] border-plum flex items-center justify-center mb-3">
                    <v.icon className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <h3 className="font-display text-body-lg font-bold text-plum mb-1">{v.title}</h3>
                  <p className="text-body-xs text-plum/75 leading-relaxed">{v.desc}</p>
                </div>
              ))}
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <section className="mb-8">
            <h2 className="font-display text-2xl font-bold text-plum mb-4">Meet the Team</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {team.map((member) => (
                <div key={member.name} className="card p-5 flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-plum text-cream border-[1.5px] border-plum flex items-center justify-center font-display font-extrabold text-xl shrink-0">
                    {member.name.slice(0, 1)}
                  </div>
                  <div>
                    <h3 className="font-display text-body-lg font-bold text-plum">{member.name}</h3>
                    <p className="font-mono text-xs text-plum/70">{member.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal delay={0.12}>
          <section>
            <div className="card p-8 text-left sm:text-center">
              <Store className="w-10 h-10 text-plum sm:mx-auto mb-3" strokeWidth={1.75} />
              <h2 className="font-display text-2xl font-bold text-plum mb-2">Join your campus board</h2>
              <p className="text-body-sm text-plum/75 mb-6">
                Start buying and selling with verified students on your campus.
              </p>
              <div className="flex flex-wrap gap-3 sm:justify-center">
                <Link to="/signup" className="btn-primary rounded-full px-6">Get Started</Link>
                <Link to="/" className="btn-secondary rounded-full px-6">Browse Listings</Link>
              </div>
            </div>
          </section>
        </ScrollReveal>
      </Suspense>
    </div>
  );
}
