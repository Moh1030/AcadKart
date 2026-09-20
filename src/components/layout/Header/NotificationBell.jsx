import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell } from 'lucide-react';
import { useNotifications } from '@/features/notifications/hooks/useNotifications';

export default function NotificationBell({ onCloseOthers }) {
  const { notifications, unreadCount, markAsRead } = useNotifications();
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();
  const notifRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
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

  return (
    <div className="relative" ref={notifRef}>
      <button
        onClick={toggleDropdown}
        className="relative p-2 rounded-full hover:bg-gray-100/80 text-gray-700 transition-colors flex items-center justify-center"
        aria-label="Notifications"
        title="Notifications"
      >
        <Bell className="w-4.5 h-4.5" />
        {unreadCount > 0 && (
          <span className="absolute top-0.5 right-0.5 min-w-[16px] h-[16px] rounded-full bg-indigo-600 text-white text-[9px] font-bold flex items-center justify-center px-1 animate-pulse shadow-sm">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2.5 w-80 bg-white/95 backdrop-blur-xl border border-gray-100 rounded-3xl shadow-xl shadow-gray-200/50 p-4 z-50 text-left"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-2.5 mb-3">
              <h3 className="font-display text-body-md font-bold text-gray-900">Notifications</h3>
            </div>

            <div className="max-h-60 overflow-y-auto space-y-2 no-scrollbar">
              {notifications.length === 0 ? (
                <p className="text-body-sm text-gray-400 text-center py-4">No notifications yet</p>
              ) : (
                notifications.slice(0, 5).map((n) => (
                  <div
                    key={n.id}
                    onClick={() => {
                      markAsRead(n.id);
                      setShowDropdown(false);
                      if (n.listingId) {
                        navigate(`/listing/${n.listingId}`);
                      } else {
                        navigate('/notifications');
                      }
                    }}
                    className={`p-2.5 rounded-2xl hover:bg-gray-50 cursor-pointer transition-colors text-left border border-transparent ${
                      !n.read ? 'bg-indigo-50/50 border-indigo-100' : ''
                    }`}
                  >
                    <p className="text-body-sm font-semibold text-gray-900 leading-tight">{n.title}</p>
                    <p className="text-body-xs text-gray-500 line-clamp-2 mt-0.5">{n.body}</p>
                    <span className="text-[10px] text-gray-400 mt-1 block">
                      {new Date(n.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="border-t border-gray-100 pt-2.5 mt-3 text-center">
              <Link
                to="/notifications"
                onClick={() => setShowDropdown(false)}
                className="text-body-sm text-indigo-600 font-semibold hover:underline"
              >
                View all notifications
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
