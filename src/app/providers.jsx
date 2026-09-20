import { ToastProvider } from '@/contexts/ToastContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { ListingsProvider } from '@/contexts/ListingsContext';
import { WishlistProvider } from '@/contexts/WishlistContext';
import { ChatProvider } from '@/contexts/ChatContext';
import { NotificationsProvider } from '@/contexts/NotificationsContext';

export default function Providers({ children }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <ListingsProvider>
          <WishlistProvider>
            <ChatProvider>
              <NotificationsProvider>
                {children}
              </NotificationsProvider>
            </ChatProvider>
          </WishlistProvider>
        </ListingsProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
