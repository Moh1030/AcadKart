import { ToastProvider } from '@/contexts/ToastContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { ListingsProvider } from '@/contexts/ListingsContext';
import { WishlistProvider } from '@/contexts/WishlistContext';
import { ChatProvider } from '@/contexts/ChatContext';
import { NotificationsProvider } from '@/contexts/NotificationsContext';
import { GeolocationProvider } from '@/contexts/GeolocationContext';

export default function Providers({ children }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <GeolocationProvider>
          <ListingsProvider>
            <WishlistProvider>
              <ChatProvider>
                <NotificationsProvider>
                  {children}
                </NotificationsProvider>
              </ChatProvider>
            </WishlistProvider>
          </ListingsProvider>
        </GeolocationProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
