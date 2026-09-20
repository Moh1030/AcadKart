import { Store, Target, Heart, Shield, TrendingUp } from 'lucide-react';
import { PageHeader } from '@/components/layout/Breadcrumbs';

const stats = [
  { value: '500+', label: 'Verified Students' },
  { value: '2,000+', label: 'Items Listed' },
  { value: '12', label: 'Categories' },
  { value: '1', label: 'Acadkart Community' },
];

const values = [
  {
    icon: Heart,
    title: 'Student-First',
    desc: 'Every feature is designed with students in mind from college email verification to college-local meetups.',
  },
  {
    icon: Shield,
    title: 'Safety Built-In',
    desc: 'Verified profiles, in-app chat, and safety guidelines keep transactions secure and trustworthy.',
  },
  {
    icon: TrendingUp,
    title: 'Sustainable',
    desc: 'By making it easy to buy and sell second-hand, we reduce waste and make college life more affordable.',
  },
];

const team = [
  { name: 'Mohit Kumar Agarwal', role: 'Founder & Chief Designer', avatar: 'https://avatars.githubusercontent.com/u/10000000?v=4' },
  ];

export default function AboutUs() {
  return (
    <div className="max-w-4xl mx-auto px-4 md:px-12 py-6">
      <PageHeader title="About Acadkart" subtitle="Our mission, our story, our team" />

      {/* Mission */}
      <section className="card p-8 mb-8 bg-gradient-to-br from-primary/5 via-surface to-surface-container-low">
        <div className="flex items-start gap-4 mb-4">
          <div className="w-12 h-12 rounded-btn bg-primary flex items-center justify-center shrink-0">
            <Target className="w-6 h-6 text-on-primary" />
          </div>
          <div>
            <h2 className="text-headline-lg text-on-surface mb-2">Our Mission</h2>
            <p className="text-body-lg text-on-surface-variant leading-relaxed">
              To create a safe, trusted, and student-friendly marketplace where college students can buy and sell with confidence. We believe campus communities deserve better than anonymous online classifieds they deserve a platform built specifically for them, with verification, safety, and locality at its core.
            </p>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="card p-4 text-center">
            <p className="text-headline-lg text-primary">{stat.value}</p>
            <p className="text-body-sm text-on-surface-variant mt-1">{stat.label}</p>
          </div>
        ))}
      </section>

      {/* Story */}
      <section className="mb-8">
        <h2 className="text-headline-lg text-on-surface mb-4">Our Story</h2>
        <div className="card p-6">
          <div className="space-y-4 text-body-lg text-on-surface-variant leading-relaxed">
            <p>
              Acadkart was conceptualized in 2025 based on the original vision of Mohit. Seeing how students bought and sold textbooks, electronics, and furniture through scattered WhatsApp groups and unsafe social posts, Mohit proposed a verified peer-to-peer college marketplace.
            </p>
            <p>
              Together with some friends, we set out to build this platform: a marketplace requiring student verification, showing how far away each listing is, and keeping communication in-app. No more traveling across town or dealing with non-student accounts. Just safe, local college commerce.
            </p>
            <p>
              Today, Acadkart serves thousands of students across college campuses, with new listings every day and a growing community of verified buyers and sellers. We're just getting started.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="mb-8">
        <h2 className="text-headline-lg text-on-surface mb-4">What We Value</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {values.map((v) => (
            <div key={v.title} className="card p-4">
              <div className="w-10 h-10 rounded-btn bg-primary/10 flex items-center justify-center mb-3">
                <v.icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="text-body-lg font-semibold text-on-surface mb-1">{v.title}</h3>
              <p className="text-body-sm text-on-surface-variant">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Team */}
      <section className="mb-8">
        <h2 className="text-headline-lg text-on-surface mb-4">Meet the Team</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {team.map((member) => (
            <div key={member.name} className="card p-4 text-center">
              <img
                src={member.avatar}
                alt={member.name}
                className="w-16 h-16 rounded-full object-cover mx-auto mb-3"
              />
              <h3 className="text-body-lg font-semibold text-on-surface">{member.name}</h3>
              <p className="text-body-sm text-on-surface-variant">{member.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section>
        <div className="card p-8 text-center bg-gradient-to-r from-primary/5 to-surface-container-low">
          <Store className="w-10 h-10 text-primary mx-auto mb-3" />
          <h2 className="text-headline-lg text-on-surface mb-2">Join the community</h2>
          <p className="text-body-lg text-on-surface-variant mb-4">
            Start buying and selling with students on your campus today
          </p>
          <div className="flex gap-3 justify-center">
            <a href="/signup" className="btn-primary">Get Started</a>
            <a href="/" className="btn-secondary">Browse Listings</a>
          </div>
        </div>
      </section>
    </div>
  );
}
