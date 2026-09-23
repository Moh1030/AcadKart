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
    <div className="max-w-4xl mx-auto px-4 md:px-12 py-6 text-left">
      <PageHeader title="About Acadkart" subtitle="Our mission, our story, our team" />

      {/* Mission */}
      <section className="card p-8 mb-8 bg-indigo-50/50 border border-indigo-100 rounded-2xl shadow-xs">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center shrink-0 shadow-xs">
            <Target className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 mb-2">Our Mission</h2>
            <p className="text-body-sm text-slate-600 leading-relaxed">
              To create a safe, trusted, and student-friendly marketplace where college students can buy and sell with confidence. We believe campus communities deserve better than anonymous online classifieds they deserve a platform built specifically for them, with verification, safety, and locality at its core.
            </p>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="card p-5 text-center bg-white border border-slate-200/80 rounded-2xl shadow-xs">
            <p className="font-display text-3xl font-bold text-indigo-600">{stat.value}</p>
            <p className="text-body-xs font-medium text-slate-500 mt-1">{stat.label}</p>
          </div>
        ))}
      </section>

      {/* Story */}
      <section className="mb-8">
        <h2 className="font-display text-2xl font-bold text-slate-900 mb-4">Our Story</h2>
        <div className="card p-6 md:p-8 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <div className="space-y-4 text-body-sm text-slate-600 leading-relaxed">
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
        <h2 className="font-display text-2xl font-bold text-slate-900 mb-4">What We Value</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {values.map((v) => (
            <div key={v.title} className="card p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center mb-3">
                <v.icon className="w-5 h-5 text-indigo-600" />
              </div>
              <h3 className="font-display text-body-md font-bold text-slate-900 mb-1">{v.title}</h3>
              <p className="text-body-xs text-slate-500 leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Team */}
      <section className="mb-8">
        <h2 className="font-display text-2xl font-bold text-slate-900 mb-4">Meet the Team</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {team.map((member) => (
            <div key={member.name} className="card p-5 text-center bg-white border border-slate-200/80 rounded-2xl shadow-xs">
              <img
                src={member.avatar}
                alt={member.name}
                className="w-16 h-16 rounded-full object-cover mx-auto mb-3 border border-slate-200/60"
              />
              <h3 className="font-display text-body-sm font-bold text-slate-900">{member.name}</h3>
              <p className="text-body-xs text-slate-500">{member.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section>
        <div className="card p-8 text-center bg-slate-50 border border-slate-200/80 rounded-2xl shadow-xs">
          <Store className="w-10 h-10 text-indigo-600 mx-auto mb-3" />
          <h2 className="font-display text-2xl font-bold text-slate-900 mb-2">Join the community</h2>
          <p className="text-body-sm text-slate-600 mb-6">
            Start buying and selling with students on your campus today
          </p>
          <div className="flex gap-3 justify-center">
            <a href="/signup" className="btn-primary rounded-xl px-6">Get Started</a>
            <a href="/" className="btn-secondary rounded-xl px-6">Browse Listings</a>
          </div>
        </div>
      </section>
    </div>
  );
}
