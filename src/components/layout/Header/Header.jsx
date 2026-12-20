import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ChevronDown,
  Heart,
  MessageCircle,
  Search,
  Menu,
  X,
  Plus,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useChat } from '@/features/chat/hooks/useChat';
import { useListings } from '@/features/listings/hooks/useListings';
import Logo from './Logo';
import LocationBadge from './LocationBadge';
import NotificationBell from './NotificationBell';
import ProfileMenu from './ProfileMenu';
import PremiumButton from '@/components/ui/PremiumButton';
import AisleList from '@/features/listings/components/Home/AisleList';
import ExpandableSearch from '@/features/listings/components/Header/ExpandableSearch';

const QUICK_PICKS = [
  { label: 'Just listed', to: '/search?sort=newest' },
  { label: 'Under ₹500', to: '/search?maxPrice=500' },
  { label: 'Nearest first', to: '/search?sort=distance' },
  { label: 'For rent', to: '/search?type=rent' },
  { label: 'My campus', to: '/search?campus=1' },
];

export default function Header() {
  const { user } = useAuth();
  const { totalUnread } = useChat();
  const { listings } = useListings();
  const { pathname, search } = useLocation();
  const prefersReduced = useReducedMotion();

  const [buyOpen, setBuyOpen] = useState(false);
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileBuyOpen, setMobileBuyOpen] = useState(true);
  const [hidden, setHidden] = useState(false);

  const lastScrollY = useRef(0);
  const buyHoverTimer = useRef(null);
  const buyRef = useRef(null);

  // Close menus on route change
  useEffect(() => {
    setBuyOpen(false);
    setSearchExpanded(false);
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
  }, [pathname, search]);

  // Hide on scroll down (>80px), reveal on scroll up; never hide while overlay is open
  useEffect(() => {
    const anyOpen = buyOpen || searchExpanded || mobileMenuOpen || mobileSearchOpen;
    if (anyOpen) {
      setHidden(false);
      return undefined;
    }
    const onScroll = () => {
      const y = window.scrollY;
      if (y > 80 && y > lastScrollY.current + 6) {
        setHidden(true);
      } else if (y < lastScrollY.current - 6 || y <= 80) {
        setHidden(false);
      }
      lastScrollY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [buyOpen, searchExpanded, mobileMenuOpen, mobileSearchOpen]);

  // Close Buy dropdown on outside click or Escape
  useEffect(() => {
    if (!buyOpen) return undefined;
    const onClick = (e) => {
      if (buyRef.current && !buyRef.current.contains(e.target)) {
        setBuyOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setBuyOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [buyOpen]);

  const handleBuyEnter = () => {
    clearTimeout(buyHoverTimer.current);
    buyHoverTimer.current = setTimeout(() => setBuyOpen(true), 120);
  };

  const handleBuyLeave = () => {
    clearTimeout(buyHoverTimer.current);
    buyHoverTimer.current = setTimeout(() => setBuyOpen(false), 160);
  };

  const isRentActive = pathname === '/search' && search.includes('type=rent');
  const isBuyActive = (pathname === '/search' && !isRentActive) || buyOpen;
  const sellHref = user ? '/sell' : '/login?redirectTo=%2Fsell';

  const navItems = [
    { key: 'rent', label: 'Rent', to: '/search?type=rent', active: isRentActive },
    { key: 'events', label: 'Events', to: '/events', active: pathname === '/events' },
    { key: 'requests', label: 'Requests', to: '/requirements', active: pathname === '/requirements' },
  ];

  return (
    <>
      <header
        className={`sticky top-0 z-50 bg-cream border-b border-plum/15 transition-transform duration-200 ${
          hidden ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        <div className="page-container h-[60px] lg:h-[72px] flex items-center gap-3 lg:gap-5 relative">
          {/* Mobile search overlay row */}
          {mobileSearchOpen ? (
            <div className="w-full lg:hidden">
              <ExpandableSearch
                expanded={mobileSearchOpen}
                onExpandChange={setMobileSearchOpen}
                mobileOverlay
              />
            </div>
          ) : (
            <>
              {/* Brand logo */}
              <Logo />

              {/* Desktop Primary Nav — collapses smoothly when search expands */}
              <nav
                aria-label="Primary navigation"
                className={`hidden lg:flex items-center gap-5 shrink-0 transition-all duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  searchExpanded
                    ? 'max-w-0 opacity-0 overflow-hidden pointer-events-none'
                    : 'max-w-[30rem] opacity-100'
                }`}
              >
                {/* Buy ▾ mega-dropdown trigger */}
                <div
                  ref={buyRef}
                  className="relative py-2"
                  onMouseEnter={handleBuyEnter}
                  onMouseLeave={handleBuyLeave}
                >
                  <button
                    type="button"
                    aria-expanded={buyOpen}
                    aria-haspopup="true"
                    onClick={() => setBuyOpen((o) => !o)}
                    className={`relative inline-flex items-center gap-1 text-[15px] font-medium whitespace-nowrap transition-colors py-1 ${
                      isBuyActive ? 'text-plum' : 'text-plum/70 hover:text-plum'
                    }`}
                  >
                    Buy
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-150 ${buyOpen ? 'rotate-180' : ''}`}
                      strokeWidth={1.75}
                    />
                    {isBuyActive && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute -bottom-0.5 left-0 right-0 h-[2px] bg-plum rounded-full"
                      />
                    )}
                  </button>

                  <AnimatePresence>
                    {buyOpen && (
                      <motion.div
                        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
                        transition={{ duration: 0.16 }}
                        className="absolute left-0 top-[calc(100%+4px)] w-[min(92vw,56rem)] bg-cream border border-plum/20 rounded-[16px] p-6 z-50 text-left"
                      >
                        <div className="grid grid-cols-3 gap-8">
                          <div className="col-span-2">
                            <p className="eyebrow mb-3">browse by aisle</p>
                            <AisleList
                              listings={listings}
                              variant="compact"
                              onSelect={() => setBuyOpen(false)}
                            />
                          </div>
                          <div>
                            <p className="eyebrow mb-3">quick picks</p>
                            <ul className="space-y-2.5">
                              {QUICK_PICKS.map((pick) => (
                                <li key={pick.label}>
                                  <Link
                                    to={pick.to}
                                    onClick={() => setBuyOpen(false)}
                                    className="flex items-center justify-between text-[14px] font-medium text-plum hover:translate-x-1 transition-transform py-1"
                                  >
                                    {pick.label}
                                    <ArrowRight className="w-3.5 h-3.5 text-plum/60" strokeWidth={1.75} />
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                        <div className="mt-5 pt-4 border-t border-plum/15 flex justify-end">
                          <Link
                            to="/search"
                            onClick={() => setBuyOpen(false)}
                            className="btn-link"
                          >
                            See everything
                            <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                          </Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Rent / Events / Requests */}
                {navItems.map((item) => (
                  <Link
                    key={item.key}
                    to={item.to}
                    className={`relative text-[15px] font-medium whitespace-nowrap transition-colors py-1 ${
                      item.active ? 'text-plum' : 'text-plum/70 hover:text-plum'
                    }`}
                  >
                    {item.label}
                    {item.active && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute -bottom-0.5 left-0 right-0 h-[2px] bg-plum rounded-full"
                      />
                    )}
                  </Link>
                ))}
              </nav>

              {/* Flexible spacer */}
              <div className={`flex-1 min-w-0 ${searchExpanded ? 'hidden lg:block' : ''}`} />

              {/* Location chip (hidden < 1280px and collapses while search expanded) */}
              <div
                className={`hidden xl:flex shrink-0 transition-all duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  searchExpanded ? 'max-w-0 opacity-0 overflow-hidden pointer-events-none' : 'max-w-[14rem] opacity-100'
                }`}
              >
                <LocationBadge />
              </div>

              {/* Desktop expandable search */}
              <div className="hidden lg:flex items-center shrink-0 min-w-0" style={searchExpanded ? { flex: '1 1 auto', maxWidth: '44rem' } : undefined}>
                <ExpandableSearch
                  expanded={searchExpanded}
                  onExpandChange={setSearchExpanded}
                />
              </div>

              {/* Mobile icons (<1024px) */}
              <div className="flex lg:hidden items-center gap-1.5 ml-auto shrink-0">
                <button
                  type="button"
                  onClick={() => setMobileSearchOpen(true)}
                  aria-label="Open search"
                  className="btn-icon"
                >
                  <Search className="w-4 h-4" strokeWidth={1.75} />
                </button>
                <Link
                  to={sellHref}
                  aria-label="Sell or rent out an item"
                  className="w-10 h-10 rounded-full bg-plum text-cream flex items-center justify-center shrink-0"
                >
                  <Plus className="w-4 h-4" strokeWidth={2} />
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open menu"
                  className="btn-icon"
                >
                  <Menu className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>

              {/* Desktop right cluster */}
              <div className="hidden lg:flex items-center gap-2 shrink-0">
                {user && (
                  <>
                    <Link
                      to="/wishlist"
                      className="btn-icon"
                      title="Wishlist"
                      aria-label="Wishlist"
                    >
                      <Heart className="w-4 h-4" strokeWidth={1.75} />
                    </Link>
                    <Link
                      to="/chat"
                      className="relative btn-icon"
                      title="Messages"
                      aria-label="Messages"
                    >
                      <MessageCircle className="w-4 h-4" strokeWidth={1.75} />
                      {totalUnread > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] rounded-full bg-plum text-cream font-mono text-[9px] flex items-center justify-center px-1">
                          {totalUnread > 9 ? '9+' : totalUnread}
                        </span>
                      )}
                    </Link>
                    <NotificationBell />
                  </>
                )}

                <PremiumButton to={sellHref} size="sm" showArrow={false}>
                  + Sell
                </PremiumButton>

                {!user ? (
                  <div className="flex items-center gap-2 ml-1">
                    <Link
                      to="/login"
                      className="text-[14px] font-medium text-plum/80 hover:text-plum whitespace-nowrap px-2"
                    >
                      Log in
                    </Link>
                    <PremiumButton to="/signup" variant="secondary" size="sm" showArrow={false}>
                      Sign up
                    </PremiumButton>
                  </div>
                ) : (
                  <ProfileMenu />
                )}
              </div>
            </>
          )}
        </div>
      </header>

      {/* Mobile full-height cream menu sheet */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-[80] bg-cream flex flex-col lg:hidden overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
          >
            <div className="page-container h-[60px] flex items-center justify-between border-b border-plum/15 shrink-0">
              <Logo />
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileMenuOpen(false)}
                className="btn-icon"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="page-container py-6 flex-1 space-y-6 text-left">
              <div>
                <LocationBadge />
              </div>

              {/* Buy accordion */}
              <div className="border-y border-plum/15 py-3">
                <button
                  type="button"
                  aria-expanded={mobileBuyOpen}
                  onClick={() => setMobileBuyOpen((o) => !o)}
                  className="w-full flex items-center justify-between text-lg font-semibold text-plum py-1"
                >
                  Buy
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${mobileBuyOpen ? 'rotate-180' : ''}`}
                    strokeWidth={1.75}
                  />
                </button>
                {mobileBuyOpen && (
                  <div className="pt-3 space-y-4">
                    <AisleList
                      listings={listings}
                      variant="compact"
                      onSelect={() => setMobileMenuOpen(false)}
                    />
                    <div className="flex flex-wrap gap-2 pt-2">
                      {QUICK_PICKS.map((p) => (
                        <Link
                          key={p.label}
                          to={p.to}
                          onClick={() => setMobileMenuOpen(false)}
                          className="chip chip-default"
                        >
                          {p.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-3">
                {navItems.map((item) => (
                  <Link
                    key={item.key}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-lg font-semibold text-plum py-1 border-b border-plum/15"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="page-container py-5 border-t border-plum/15 shrink-0">
              {!user ? (
                <div className="grid grid-cols-2 gap-3">
                  <PremiumButton to="/login" variant="secondary" showArrow={false} className="w-full">
                    Log in
                  </PremiumButton>
                  <PremiumButton to="/signup" variant="primary" showArrow={false} className="w-full">
                    Sign up
                  </PremiumButton>
                </div>
              ) : (
                <PremiumButton to="/profile" variant="secondary" showArrow={false} className="w-full">
                  My Profile
                </PremiumButton>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
