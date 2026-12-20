import { Link } from 'react-router-dom';
import { Store, Info, Shield, HelpCircle, BookOpen, Users, Briefcase } from 'lucide-react';

export default function Footer() {
  const sections = [
    {
      title: 'About',
      links: [
        { label: 'About Us', to: '/about', icon: Info },
        { label: 'Careers', to: '/careers', icon: Briefcase },
        { label: 'Community Rules', to: '/community-rules', icon: BookOpen },
      ],
    },
    {
      title: 'Support',
      links: [
        { label: 'Help Center', to: '/help', icon: HelpCircle },
        { label: 'Safety Center', to: '/safety', icon: Shield },
      ],
    },
    {
      title: 'Community',
      links: [
        { label: 'Our Team', to: '/about', icon: Users },
        { label: 'Events', to: '/events', icon: Store },
      ],
    },
  ];

  return (
    <footer className="bg-plum text-cream border-t-[1.5px] border-plum mt-0 text-left">
      <div className="max-w-7xl mx-auto px-6 pt-16 pb-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-[10px] bg-mint text-plum border-[1.5px] border-mint flex items-center justify-center">
                <Store className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <span className="font-display text-2xl italic text-cream tracking-tight">Acadkart</span>
            </Link>
            <p className="text-body-sm text-cream/80 max-w-xs leading-relaxed">
              The peer-to-peer notice board for verified college students. Buy, sell, and swap safely on your campus.
            </p>
          </div>

          {sections.map((section) => (
            <div key={section.title}>
              <h4 className="font-sans text-[12px] font-bold text-cream/70 uppercase tracking-[0.14em] mb-4">
                {section.title}
              </h4>
              <ul className="space-y-3">
                {section.links.map(({ label, to, icon: Icon }) => (
                  <li key={label}>
                    <Link
                      to={to}
                      className="text-body-sm text-cream/90 hover:text-cream hover:underline underline-offset-4 transition-colors flex items-center gap-2"
                    >
                      <Icon className="w-4 h-4 text-cream/70" strokeWidth={1.75} />
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Oversized editorial Instrument Serif wordmark (~12vw) */}
        <div className="mt-12 pt-8 border-t-[1.5px] border-dashed border-cream/30">
          <div className="font-display italic font-normal text-cream tracking-[-0.04em] leading-[0.88] text-[clamp(3.75rem,12vw,11rem)] select-none overflow-hidden">
            Acadkart
          </div>
          <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="font-mono text-xs text-cream/75">
              © 2026 Acadkart. Designed and conceptualized by Mohit Kumar Agarwal, Kolkata.
            </p>
            <div className="flex items-center gap-6 font-mono text-xs text-cream/85">
              <Link to="/community-rules" className="hover:underline underline-offset-4">Terms</Link>
              <Link to="/safety" className="hover:underline underline-offset-4">Privacy</Link>
              <Link to="/help" className="hover:underline underline-offset-4">Contact</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
