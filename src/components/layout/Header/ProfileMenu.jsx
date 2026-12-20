import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { User as UserIcon, History, LogOut } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import ThemeToggle from '@/components/ui/ThemeToggle';

export default function ProfileMenu({ onCloseOthers }) {
  const { user, signOut } = useAuth();
  const { showToast } = useToast();
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();
  const avatarRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (avatarRef.current && !avatarRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleDropdown = () => {
    const nextState = !showDropdown;
    setShowDropdown(nextState);
    if (nextState && onCloseOthers) {
      onCloseOthers();
    }
  };

  const handleLogout = async () => {
    try {
      setShowDropdown(false);
      await signOut();
      showToast('Logged out successfully', 'success');
      navigate('/');
    } catch (err) {
      showToast('Failed to logout', 'error');
    }
  };

  return (
    <div className="relative shrink-0" ref={avatarRef}>
      <button
        onClick={toggleDropdown}
        className="w-9 h-9 shrink-0 rounded-full border-[1.5px] border-ink hover:shadow-hard-sm transition-all flex items-center justify-center p-0 overflow-hidden"
        aria-label="User menu"
      >
        {user?.avatarUrl ? (
          <img src={user.avatarUrl} alt={user.name} className="w-9 h-9 rounded-full object-cover shrink-0" />
        ) : (
          <div className="w-9 h-9 rounded-full bg-fill text-bg flex items-center justify-center font-mono font-medium text-[12px] shrink-0">
            {user?.name ? user.name.substring(0, 2).toUpperCase() : <UserIcon className="w-4 h-4" strokeWidth={1.75} />}
          </div>
        )}
      </button>

      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2.5 w-52 bg-bg border-[1.5px] border-ink rounded-[14px] shadow-hard p-1.5 z-50 text-left"
          >
            <Link
              to="/profile"
              onClick={() => setShowDropdown(false)}
              className="flex items-center gap-2.5 px-3 py-2 text-body-sm text-ink hover:bg-mint/35 rounded-lg transition-colors font-medium"
            >
              <UserIcon className="w-4 h-4 text-ink/70" strokeWidth={1.75} />
              My Profile
            </Link>
            <Link
              to="/transactions"
              onClick={() => setShowDropdown(false)}
              className="flex items-center gap-2.5 px-3 py-2 text-body-sm text-ink hover:bg-mint/35 rounded-lg transition-colors font-medium"
            >
              <History className="w-4 h-4 text-ink/70" strokeWidth={1.75} />
              Transaction History
            </Link>
            <div className="px-3 py-2 flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-ink/70">Theme</span>
              <ThemeToggle showLabel />
            </div>
            <div className="border-t-[1.5px] border-dashed border-ink/25 my-1" />
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-body-sm text-cream bg-plum hover:bg-plum/90 rounded-lg transition-colors font-semibold text-left border border-ink"
            >
              <LogOut className="w-4 h-4 text-cream" strokeWidth={1.75} />
              Logout
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
