import { Link, useLocation } from 'react-router-dom';
import { Home, Search, Plus, MessageCircle, User as UserIcon } from 'lucide-react';
import { useChat } from '@/features/chat/hooks/useChat';

export default function BottomNav() {
  const location = useLocation();
  const { totalUnread } = useChat();

  if (location.pathname.startsWith('/listing/')) return null;

  const items = [
    { to: '/', icon: Home, label: 'Home' },
    { to: '/search', icon: Search, label: 'Search' },
    { to: '/sell', icon: Plus, label: 'Sell', isCenter: true },
    { to: '/chat', icon: MessageCircle, label: 'Chat', badge: totalUnread },
    { to: '/profile', icon: UserIcon, label: 'Profile' },
  ];

  const isActive = (to) => {
    if (to === '/') return location.pathname === '/';
    return location.pathname.startsWith(to);
  };

  return (
    <nav aria-label="Mobile navigation" className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-cream border-t-[1.5px] border-plum pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-around h-16 px-1">
        {items.map(({ to, icon: Icon, label, badge, isCenter }) => {
          const active = isActive(to);
          if (isCenter) {
            return (
              <Link
                key={to}
                to={to}
                aria-label="Sell an item"
                className="relative -mt-6 flex flex-col items-center gap-0.5 group"
              >
                <span className="w-12 h-12 rounded-full bg-plum text-cream border-[1.5px] border-plum shadow-hard-sm flex items-center justify-center transition-transform duration-150 group-active:scale-95">
                  <Icon className="w-6 h-6" strokeWidth={2.25} />
                </span>
                <span className="font-mono text-[10px] font-medium uppercase tracking-wide text-plum">{label}</span>
              </Link>
            );
          }
          return (
            <Link
              key={to}
              to={to}
              aria-label={label}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-full transition-colors ${
                active ? 'bg-mint text-plum border border-plum font-bold' : 'text-plum/75 hover:text-plum'
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" strokeWidth={1.75} />
                {badge && badge > 0 ? (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] rounded-full bg-plum text-cream border border-cream font-mono text-[9px] font-medium flex items-center justify-center px-1">
                    {badge > 9 ? '9+' : badge}
                  </span>
                ) : null}
              </div>
              <span className="font-mono text-[10px] uppercase tracking-tight">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
