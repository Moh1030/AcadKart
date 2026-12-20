import { Link } from 'react-router-dom';
import { Store, Info, Shield, HelpCircle, BookOpen, Users, Briefcase } from 'lucide-react';
import ThemeToggle from '@/components/ui/ThemeToggle';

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
    <footer className="bg-plum text-cream border-t-[1.5px] border-ink mt-20 text-left">
      <div className="max-w-7xl mx-auto px-6 pt-14 pb-10 md:pt-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-[10px] bg-mint text-plum border-[1.5px] border-cream flex items-center justify-center">
                <Store className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <span className="font-display text-xl font-extrabold text-cream tracking-tight">Acadkart</span>
            </Link>
            <p className="text-body-xs text-cream/80 max-w-xs leading-relaxed mb-4">
              The peer-to-peer notice board for college students. Buy, sell, and meet up safely on your campus.
            </p>
            <ThemeToggle showLabel onLight />
          </div>

          {sections.map((section) => (
            <div key={section.title}>
              <h4 className="font-mono text-[11px] font-medium text-cream/70 uppercase tracking-[0.14em] mb-4">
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

        {/* Oversized editorial wordmark */}
        <div className="mt-12 pt-8 border-t-[1.5px] border-dashed border-cream/30">
          <div className="font-display font-extrabold text-cream tracking-[-0.04em] leading-[0.9] text-[52px] sm:text-[84px] md:text-[120px] select-none overflow-hidden">
            ACADKART
          </div>
          <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="font-mono text-xs text-cream/75">
              © 2026 Acadkart. Designed and conceptualized by Mohit Kumar Agarwal, Kolkata.
            </p>
            <div className="flex items-center gap-6 font-mono text-xs text-cream/80">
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
