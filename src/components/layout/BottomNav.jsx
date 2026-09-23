import { Link, useLocation } from 'react-router-dom';
import { Home, Search, Heart, MessageCircle, User as UserIcon } from 'lucide-react';
import { useChat } from '@/features/chat/hooks/useChat';

export default function BottomNav() {
  const location = useLocation();
  const { totalUnread } = useChat();

  const items = [
    { to: '/', icon: Home, label: 'Home' },
    { to: '/search', icon: Search, label: 'Search' },
    { to: '/wishlist', icon: Heart, label: 'Wishlist' },
    { to: '/chat', icon: MessageCircle, label: 'Chat', badge: totalUnread },
    { to: '/profile', icon: UserIcon, label: 'Profile' },
  ];

  const isActive = (to) => {
    if (to === '/') return location.pathname === '/';
    return location.pathname.startsWith(to);
  };

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-lg border-t border-slate-200/80 pb-[env(safe-area-inset-bottom)] shadow-xs">
      <div className="flex items-center justify-around h-16">
        {items.map(({ to, icon: Icon, label, badge }) => {
          const active = isActive(to);
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 transition-colors ${
                active ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <div className="relative">
                <Icon className="w-5.5 h-5.5" strokeWidth={active ? 2.5 : 2} />
                {badge && badge > 0 ? (
                  <span className="absolute -top-1 -right-2 min-w-[16px] h-[16px] rounded-full bg-indigo-600 text-white text-[9px] font-bold flex items-center justify-center px-1 shadow-xs">
                    {badge}
                  </span>
                ) : null}
              </div>
              <span className={`text-[10px] ${active ? 'font-bold' : 'font-medium'}`}>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
