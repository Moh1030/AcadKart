import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Heart, MessageCircle } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useChat } from '@/features/chat/hooks/useChat';
import Logo from './Logo';
import SearchBar from './SearchBar';
import NotificationBell from './NotificationBell';
import ProfileMenu from './ProfileMenu';
import NavLinks from './NavLinks';

export default function Header() {
  const { user } = useAuth();
  const { totalUnread } = useChat();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/80 backdrop-blur-xl border-b border-gray-100/60 shadow-glass py-2'
          : 'bg-white/60 backdrop-blur-lg border-b border-transparent py-2.5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 flex flex-col gap-2.5 w-full">
        {/* ROW 1: Logo (Left) + Location & Search Bar (Center) + Icons Cluster & CTAs (Right) */}
        <div className="flex items-center justify-between gap-3 sm:gap-4 w-full">
          {/* Left: Brand Logo */}
          <Logo />

          {/* Center: Location & Search Combined Bar */}
          <SearchBar />

          {/* Right: Actions Cluster [Notifications] [Wishlist] [Chat] [Post Ad] [Profile Avatar] */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {!user ? (
              <div className="flex items-center gap-2 sm:gap-3">
                <Link
                  to="/login"
                  className="text-body-sm font-semibold text-gray-700 hover:text-indigo-600 transition-colors px-2.5 py-1.5"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="bg-indigo-600 text-white font-semibold text-body-sm px-4 py-2 rounded-full hover:bg-indigo-700 active:scale-95 transition-all shadow-md shadow-indigo-500/20"
                >
                  Sign up
                </Link>
              </div>
            ) : (
              <>
                {/* Notification Bell Dropdown */}
                <NotificationBell />

                {/* Wishlist Heart Icon */}
                <Link
                  to="/wishlist"
                  className="p-2 rounded-full hover:bg-gray-100/80 text-gray-700 hover:text-indigo-600 transition-colors flex items-center justify-center"
                  title="Wishlist"
                >
                  <Heart className="w-4.5 h-4.5" />
                </Link>

                {/* Chat Icon Button */}
                <Link
                  to="/chat"
                  className="relative p-2 rounded-full hover:bg-gray-100/80 text-gray-700 hover:text-indigo-600 transition-colors flex items-center justify-center"
                  title="Messages"
                >
                  <MessageCircle className="w-4.5 h-4.5" />
                  {totalUnread > 0 && (
                    <span className="absolute top-0.5 right-0.5 min-w-[16px] h-[16px] rounded-full bg-indigo-600 text-white text-[9px] font-bold flex items-center justify-center px-1 shadow-sm">
                      {totalUnread > 9 ? '9+' : totalUnread}
                    </span>
                  )}
                </Link>

                {/* Standalone Post Ad Button */}
                <Link
                  to="/sell"
                  className="hidden sm:inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-body-sm px-4 py-1.5 rounded-full shadow-md shadow-indigo-500/20 active:scale-95 transition-all ml-1"
                >
                  <Plus className="w-4 h-4 text-white" />
                  <span>Post Ad</span>
                </Link>

                {/* Mobile Quick Post Button */}
                <Link
                  to="/sell"
                  className="sm:hidden w-8.5 h-8.5 rounded-full bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 transition-all shadow-md shadow-indigo-500/20 shrink-0"
                  title="Post Ad"
                >
                  <Plus className="w-4 h-4 text-white" />
                </Link>

                {/* Profile Avatar & 3-option Dropdown */}
                <ProfileMenu />
              </>
            )}
          </div>
        </div>

        {/* ROW 2: Nav Pills (Home, Events, Requests) */}
        <NavLinks />
      </div>
    </header>
  );
}
