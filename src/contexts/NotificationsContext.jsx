import { createContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import {
  subscribeToNotifications,
  markNotificationsRead,
  markSingleNotificationRead,
} from '@/features/notifications/services/notifications.service';

export const NotificationsContext = createContext(null);

export function NotificationsProvider({ children }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      return;
    }
    const unsubscribe = subscribeToNotifications(user.id, setNotifications);
    return () => unsubscribe();
  }, [user]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllAsRead = useCallback(async () => {
    if (!user || notifications.length === 0) return;
    const unread = notifications.filter((n) => !n.read);
    if (unread.length === 0) return;
    await markNotificationsRead(unread);
  }, [user, notifications]);

  const markAsRead = useCallback(async (id) => {
    if (!user) return;
    await markSingleNotificationRead(id);
  }, [user]);

  return (
    <NotificationsContext.Provider value={{ notifications, unreadCount, markAllAsRead, markAsRead }}>
      {children}
    </NotificationsContext.Provider>
  );
}
