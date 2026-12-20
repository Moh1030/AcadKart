import { Link, useLocation } from 'react-router-dom';

export default function NavLinks() {
  const location = useLocation();

  const navItems = [
    { label: 'Home', href: '/' },
    { label: 'Events', href: '/events' },
    { label: 'Requests', href: '/requirements' },
  ];

  return (
    <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1 bg-plum border-[1.5px] border-ink p-1 rounded-full shrink-0">
      {navItems.map((item) => {
        const isActive = location.pathname === item.href;
        return (
          <Link
            key={item.href}
            to={item.href}
            className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
              isActive
                ? 'bg-cream text-plum'
                : 'text-cream hover:bg-cream/15'
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
