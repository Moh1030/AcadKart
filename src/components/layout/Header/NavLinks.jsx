import { Link, useLocation } from 'react-router-dom';

export default function NavLinks() {
  const location = useLocation();

  const navItems = [
    { label: 'Home', href: '/' },
    { label: 'Events', href: '/events' },
    { label: 'Requests', href: '/requirements' }
  ];

  return (
    <div className="flex items-center justify-center w-full pt-1">
      <nav className="flex items-center gap-1.5 bg-gray-100/80 p-1.5 rounded-full border border-gray-200/60 shadow-inner/5">
        {navItems.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <Link
              key={item.href}
              to={item.href}
              className={`px-5 py-1.5 rounded-full text-body-sm font-semibold transition-all duration-200 ${
                isActive
                  ? 'bg-white text-indigo-600 font-bold shadow-sm shadow-gray-200/80'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/60'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
