import { Link } from 'react-router-dom';
import { Plus, Heart, MessageCircle, Search } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useChat } from '@/features/chat/hooks/useChat';
import Logo from './Logo';
import SearchBar from './SearchBar';
import NotificationBell from './NotificationBell';
import ProfileMenu from './ProfileMenu';
import NavLinks from './NavLinks';
import Magnet from '@/components/reactbits/Magnet/Magnet';

export default function Header({ onOpenCommandPalette }) {
  const { user } = useAuth();
  const { totalUnread } = useChat();

  return (
    <header className="sticky top-0 z-50 bg-bg border-b-[1.5px] border-ink">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3 w-full">
        {/* Left: Brand Logo */}
        <Logo />

        {/* Desktop Primary Nav (single clean row — upgraded to PillNav in Phase 3) */}
        <NavLinks />

        {/* Center: Location & Search Combined Bar */}
        <SearchBar />

        {/* Right: Actions Cluster */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {onOpenCommandPalette && (
            <button
              type="button"
              onClick={onOpenCommandPalette}
              aria-label="Open quick search (Ctrl+K)"
              title="Quick search (Ctrl+K)"
              className="md:hidden p-2 rounded-full border border-transparent hover:border-ink hover:bg-mint/35 text-ink transition-colors flex items-center justify-center"
            >
              <Search className="w-4.5 h-4.5" strokeWidth={1.75} />
            </button>
          )}
          {!user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="text-body-sm font-semibold text-ink hover:underline underline-offset-4 transition-colors px-2 py-1.5 whitespace-nowrap"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="btn-primary rounded-full px-4 py-1.5 text-body-sm whitespace-nowrap"
              >
                Sign up
              </Link>
            </div>
          ) : (
            <>
              <NotificationBell />

              <Link
                to="/wishlist"
                className="hidden sm:flex p-2 rounded-full border border-transparent hover:border-ink hover:bg-mint/35 text-ink transition-colors items-center justify-center"
                title="Wishlist"
                aria-label="Wishlist"
              >
                <Heart className="w-4.5 h-4.5" strokeWidth={1.75} />
              </Link>

              <Link
                to="/chat"
                className="relative hidden sm:flex p-2 rounded-full border border-transparent hover:border-ink hover:bg-mint/35 text-ink transition-colors items-center justify-center"
                title="Messages"
                aria-label="Messages"
              >
                <MessageCircle className="w-4.5 h-4.5" strokeWidth={1.75} />
                {totalUnread > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] rounded-full bg-plum text-cream border border-cream font-mono text-[9px] font-medium flex items-center justify-center px-1">
                    {totalUnread > 9 ? '9+' : totalUnread}
                  </span>
                )}
              </Link>

              <Magnet className="hidden sm:inline-block ml-1">
                <Link
                  to="/sell"
                  className="inline-flex items-center gap-1.5 btn-primary rounded-full px-4 py-1.5 text-body-sm whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" strokeWidth={2.25} />
                  <span>Post Ad</span>
                </Link>
              </Magnet>

              <ProfileMenu />
            </>
          )}
        </div>
      </div>
    </header>
  );
}
