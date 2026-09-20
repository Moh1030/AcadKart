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
      ],
    },
  ];

  return (
    <footer className="bg-white border-t border-gray-100 mt-20">
      <div className="max-w-7xl mx-auto px-6 py-16 md:py-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-xl bg-gray-900 flex items-center justify-center">
                <Store className="w-4.5 h-4.5 text-white" />
              </div>
              <span className="text-title-md font-bold text-gray-900 tracking-tight">Acadkart</span>
            </Link>
            <p className="text-body-sm text-gray-500 max-w-xs leading-relaxed">
              The trusted peer-to-peer marketplace for college students. Buy, sell, and connect safely on your college campus.
            </p>
          </div>

          {sections.map((section) => (
            <div key={section.title}>
              <h4 className="text-label-bold text-gray-900 uppercase tracking-wider mb-4">
                {section.title}
              </h4>
              <ul className="space-y-3">
                {section.links.map(({ label, to, icon: Icon }) => (
                  <li key={label}>
                    <Link
                      to={to}
                      className="text-body-sm text-gray-500 hover:text-indigo-600 transition-colors flex items-center gap-2"
                    >
                      <Icon className="w-4 h-4 text-gray-400" />
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-body-sm text-gray-400">
            © 2026 Acadkart. Fully designed and conceptualized by Mohit Kumar Agarwal, Kolkata.
          </p>
          <div className="flex items-center gap-6 text-body-sm text-gray-400">
            <Link to="/community-rules" className="hover:text-indigo-600 transition-colors">Terms</Link>
            <Link to="/safety" className="hover:text-indigo-600 transition-colors">Privacy</Link>
            <Link to="/help" className="hover:text-indigo-600 transition-colors">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
