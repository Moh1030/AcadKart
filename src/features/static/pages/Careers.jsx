import { Briefcase, MapPin, Clock, ArrowRight } from 'lucide-react';
import { PageHeader } from '@/components/layout/Breadcrumbs';

const roles = [
  {
    title: 'Frontend Engineer',
    department: 'Engineering',
    location: 'Remote / Delhi',
    type: 'Full-time',
    desc: 'Build delightful user experiences with React, TypeScript, and Tailwind CSS. You\'ll own features end-to-end from design to deployment.',
    tags: ['React', 'TypeScript', 'Tailwind', 'Firebase'],
  },
  {
    title: 'Backend Engineer',
    department: 'Engineering',
    location: 'Delhi (On-site)',
    type: 'Full-time',
    desc: 'Design and scale our Firestore data models, edge functions, and real-time chat infrastructure. Experience with Firebase is a plus.',
    tags: ['Node.js', 'Firebase', 'Firestore', 'Cloud Functions'],
  },
  {
    title: 'Product Designer',
    department: 'Design',
    location: 'Remote / Delhi',
    type: 'Full-time',
    desc: 'Shape the visual language and user experience of Acadkart. You\'ll work closely with engineering to ship polished, student-friendly interfaces.',
    tags: ['Figma', 'Design Systems', 'Prototyping', 'User Research'],
  },
  {
    title: 'Community Manager',
    department: 'Growth',
    location: 'Delhi (On-site)',
    type: 'Full-time',
    desc: 'Grow Acadkart\'s presence on campuses across India. Engage with student communities, run campaigns, and gather feedback to shape our roadmap.',
    tags: ['Community', 'Social Media', 'Events', 'Content'],
  },
  {
    title: 'Acadkart Ambassador',
    department: 'Growth',
    location: 'Multiple Campuses',
    type: 'Part-time',
    desc: 'Be the face of Acadkart on your campus. Spread the word, onboard new users, and help us build a thriving local marketplace.',
    tags: ['Marketing', 'On-campus', 'Flexible hours'],
  },
];

const perks = [
  { icon: '🎓', title: 'Education Support', desc: 'Conference tickets, courses, and learning stipend' },
  { icon: '💻', title: 'Equipment', desc: 'Your choice of laptop and tools' },
  { icon: '🏠', title: 'Remote Friendly', desc: 'Flexible work from home or campus' },
  { icon: '📈', title: 'Growth', desc: 'Mentorship and clear career paths' },
  { icon: '🎉', title: 'Culture', desc: 'Regular team events and retreats' },
  { icon: '💰', title: 'Equity', desc: 'Meaningful stock options for all full-time roles' },
];

export default function Careers() {
  return (
    <div className="max-w-4xl mx-auto px-4 md:px-12 py-6 text-left">
      <PageHeader
        title="Careers at Acadkart"
        subtitle="Help us build the safest college marketplace in India"
      />

      {/* Intro */}
      <div className="card p-6 mb-8 bg-indigo-50/50 border border-indigo-100 rounded-2xl shadow-xs">
        <p className="text-body-sm text-slate-600 leading-relaxed">
          We're a small team on a big mission: to make college commerce safe, local, and student-friendly. If you're passionate about building products that make a real difference in students' lives, we'd love to hear from you.
        </p>
      </div>

      {/* Perks */}
      <section className="mb-8">
        <h2 className="font-display text-2xl font-bold text-slate-900 mb-4">Why Join Us</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {perks.map((perk) => (
            <div key={perk.title} className="card p-5 flex items-start gap-3 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
              <span className="text-2xl shrink-0">{perk.icon}</span>
              <div>
                <h3 className="font-display text-body-sm font-bold text-slate-900">{perk.title}</h3>
                <p className="text-body-xs text-slate-500 mt-0.5">{perk.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Open roles */}
      <section className="mb-8">
        <h2 className="font-display text-2xl font-bold text-slate-900 mb-4">Open Positions</h2>
        <div className="space-y-4">
          {roles.map((role) => (
            <div key={role.title} className="card p-6 bg-white border border-slate-200/80 rounded-2xl shadow-xs hover:shadow-md transition-all">
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
                  <Briefcase className="w-5 h-5 text-indigo-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-display text-body-md font-bold text-slate-900">{role.title}</h3>
                  <div className="flex flex-wrap items-center gap-3 mt-1 text-body-xs text-slate-500">
                    <span className="badge bg-slate-100 text-slate-700 font-semibold">{role.department}</span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {role.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {role.type}
                    </span>
                  </div>
                  <p className="text-body-xs text-slate-600 mt-2.5 leading-relaxed">{role.desc}</p>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {role.tags.map((tag) => (
                      <span key={tag} className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 text-[10px] font-bold">{tag}</span>
                    ))}
                  </div>
                </div>
                <button className="btn-primary !py-2 !px-4 text-body-xs rounded-xl shrink-0">
                  Apply <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* General application */}
      <div className="card p-8 text-center bg-white border border-slate-200/80 rounded-2xl shadow-xs">
        <h2 className="font-display text-body-lg font-bold text-slate-900 mb-1">Don't see your role?</h2>
        <p className="text-body-sm text-slate-500 mb-6">
          Send us your resume and we'll reach out when something opens up
        </p>
        <button className="btn-primary rounded-xl px-6">Send Open Application</button>
      </div>
    </div>
  );
}
