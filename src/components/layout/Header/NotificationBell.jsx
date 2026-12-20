import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell } from 'lucide-react';
import { useNotifications } from '@/features/notifications/hooks/useNotifications';
import AnimatedList from '@/components/reactbits/AnimatedList/AnimatedList';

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
            className={`relative w-10 h-10 rounded-full border-[1.5px] border-plum flex items-center justify-center transition-colors ${
              'bg-transparent text-plum hover:bg-mint'
            }`}
        aria-label="Notifications"
        title="Notifications"
      >
        <Bell className="w-4.5 h-4.5" strokeWidth={1.75} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] rounded-full bg-plum text-cream border border-cream font-mono text-[9px] font-medium flex items-center justify-center px-1">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2.5 w-80 bg-cream border-[1.5px] border-plum rounded-[14px] shadow-hard p-4 z-50 text-left"
          >
            <div className="flex items-center justify-between border-b-[1.5px] border-dashed border-plum/30 pb-2.5 mb-3">
              <h3 className="font-display text-body-lg font-bold text-plum">Notifications</h3>
            </div>

            <div className="max-h-60 overflow-y-auto space-y-2 no-scrollbar">
              {notifications.length === 0 ? (
                <p className="text-body-sm text-plum/60 text-center py-4">No notifications yet</p>
              ) : (
                <AnimatedList
                  items={notifications.slice(0, 5)}
                  className="space-y-2"
                  renderItem={(n) => (
                    <div
                      onClick={() => {
                        markAsRead(n.id);
                        setShowDropdown(false);
                        if (n.listingId) {
                          navigate(`/listing/${n.listingId}`);
                        } else {
                          navigate('/notifications');
                        }
                      }}
                      className={`p-2.5 rounded-lg cursor-pointer transition-colors text-left border-[1.5px] ${
                        !n.read ? 'bg-mint/30 border-plum' : 'border-plum/15 hover:bg-plum/5'
                      }`}
                    >
                      <p className="text-body-sm font-semibold text-plum leading-tight">{n.title}</p>
                      <p className="text-body-xs text-plum/70 line-clamp-2 mt-0.5">{n.body}</p>
                      <span className="font-mono text-[10px] text-plum/55 mt-1 block">
                        {new Date(n.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                />
              )}
            </div>

            <div className="border-t-[1.5px] border-dashed border-plum/30 pt-2.5 mt-3 text-center">
              <Link
                to="/notifications"
                onClick={() => setShowDropdown(false)}
                className="font-mono text-xs uppercase tracking-wider text-plum font-medium hover:underline underline-offset-4"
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
