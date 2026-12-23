import { Link } from 'react-router-dom';
import { Info, Shield, HelpCircle, BookOpen, Users, Briefcase, Calendar } from 'lucide-react';
import { BrandTile, BrandWordmark } from '@/components/layout/Header/Logo';
import { BRAND } from '@/config/brand';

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
        { label: 'Events', to: '/events', icon: Calendar },
      ],
    },
  ];

  return (
    <footer className="bg-plum text-cream border-t-[1.5px] border-plum mt-0 text-left">
      <div className="page-container pt-16 pb-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5 mb-4">
              <BrandTile />
              <BrandWordmark onPlum className="text-2xl" />
            </Link>
            <p className="text-body-sm text-cream/80 max-w-xs leading-relaxed">
              The peer-to-peer notice board for verified college students. Buy, sell, and rent safely with students at colleges near you.
            </p>
          </div>

          {sections.map((section) => (
            <div key={section.title}>
              <h2 className="font-sans text-[12px] font-bold text-cream/80 uppercase tracking-[0.14em] mb-4">
                {section.title}
              </h2>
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

        {/* Oversized bold Manrope wordmark */}
        <div className="mt-12 pt-8 border-t-[1.5px] border-dashed border-cream/30">
          <div className="select-none overflow-hidden py-2">
            <BrandWordmark
              onPlum
              tight
              sizeStyle={{ fontSize: 'clamp(4rem, 16vw, 18rem)' }}
            />
          </div>
          <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="font-mono text-xs text-cream/75">
              © 2026 {BRAND.name}. Designed and conceptualized by Mohit Kumar Agarwal, Kolkata. · Location data © OpenStreetMap contributors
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
