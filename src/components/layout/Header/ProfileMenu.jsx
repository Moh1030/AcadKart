import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { User as UserIcon, History, LogOut } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useToast } from '@/hooks/useToast';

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
        className="w-9 h-9 shrink-0 rounded-full hover:ring-2 hover:ring-indigo-300 transition-all flex items-center justify-center p-0 overflow-hidden"
        aria-label="User menu"
      >
        {user?.avatarUrl ? (
          <img src={user.avatarUrl} alt={user.name} className="w-9 h-9 rounded-full object-cover shrink-0" />
        ) : (
          <div className="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-[13px] shrink-0 shadow-sm">
            {user?.name ? user.name.substring(0, 2).toUpperCase() : <UserIcon className="w-4 h-4 text-white" />}
          </div>
        )}
      </button>

      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2.5 w-48 bg-white/95 backdrop-blur-xl border border-gray-100 rounded-2xl shadow-xl shadow-gray-200/50 p-1.5 z-50 text-left"
          >
            <Link
              to="/profile"
              onClick={() => setShowDropdown(false)}
              className="flex items-center gap-2.5 px-3 py-2 text-body-sm text-gray-700 hover:text-indigo-600 hover:bg-indigo-50/50 rounded-xl transition-colors font-medium"
            >
              <UserIcon className="w-4 h-4 text-gray-500" />
              My Profile
            </Link>
            <Link
              to="/transactions"
              onClick={() => setShowDropdown(false)}
              className="flex items-center gap-2.5 px-3 py-2 text-body-sm text-gray-700 hover:text-indigo-600 hover:bg-indigo-50/50 rounded-xl transition-colors font-medium"
            >
              <History className="w-4 h-4 text-gray-500" />
              Transaction History
            </Link>
            <div className="border-t border-gray-100 my-1" />
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-body-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors font-medium text-left"
            >
              <LogOut className="w-4 h-4 text-red-500" />
              Logout
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
