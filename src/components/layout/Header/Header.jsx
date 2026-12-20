import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Search } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useChat } from '@/features/chat/hooks/useChat';
import Logo from './Logo';
import SearchBar from './SearchBar';
import NotificationBell from './NotificationBell';
import ProfileMenu from './ProfileMenu';
import NavLinks from './NavLinks';
import Magnet from '@/components/reactbits/Magnet/Magnet';
import PremiumButton from '@/components/ui/PremiumButton';

export default function Header({ onOpenCommandPalette }) {
  const { user } = useAuth();
  const { totalUnread } = useChat();

  return (
    <header className="sticky top-0 z-50 bg-cream border-b-[1.5px] border-plum">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 h-[72px] flex items-center justify-between gap-2 sm:gap-3 w-full">
        <Logo />

        <NavLinks />

        <SearchBar />

        <div className="flex items-center gap-1.5 shrink-0">
          {onOpenCommandPalette && (
            <button
              type="button"
              onClick={onOpenCommandPalette}
              aria-label="Open quick search (Ctrl+K)"
              title="Quick search (Ctrl+K)"
              className="md:hidden btn-icon !w-10 !h-10"
            >
              <Search className="w-4 h-4" strokeWidth={1.75} />
            </button>
          )}
          {!user ? (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn-link text-[14px] px-2">
                Log in
              </Link>
              <PremiumButton to="/signup" size="sm" showArrow={false}>
                Sign up
              </PremiumButton>
            </div>
          ) : (
            <>
              <NotificationBell />

              <Link
                to="/wishlist"
                className="hidden sm:inline-flex btn-icon !w-10 !h-10"
                title="Wishlist"
                aria-label="Wishlist"
              >
                <Heart className="w-4 h-4" strokeWidth={1.75} />
              </Link>

              <Link
                to="/chat"
                className="relative hidden sm:inline-flex btn-icon !w-10 !h-10"
                title="Messages"
                aria-label="Messages"
              >
                <MessageCircle className="w-4 h-4" strokeWidth={1.75} />
                {totalUnread > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-plum text-cream border border-cream font-mono text-[9px] font-medium flex items-center justify-center px-1">
                    {totalUnread > 9 ? '9+' : totalUnread}
                  </span>
                )}
              </Link>

              <Magnet padding={40} strength={3} className="hidden sm:inline-block ml-1">
                <PremiumButton to="/sell" size="sm">
                  Post Ad
                </PremiumButton>
              </Magnet>

              <ProfileMenu />
            </>
          )}
        </div>
      </div>
    </header>
  );
}
