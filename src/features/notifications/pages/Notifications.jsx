import { Link, useNavigate } from 'react-router-dom';
import { MessageCircle, TrendingDown, CheckCircle, Eye, BadgeCheck, BellOff } from 'lucide-react';
import { formatTimeAgo } from '@/utils/format';
import { PageHeader } from '@/components/layout/Breadcrumbs';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useNotifications } from '@/features/notifications/hooks/useNotifications';

import { useEffect } from 'react';

const iconMap = {
  message: { icon: MessageCircle, color: 'text-primary', bg: 'bg-primary/10' },
  price_drop: { icon: TrendingDown, color: 'text-secondary', bg: 'bg-secondary/10' },
  sold: { icon: CheckCircle, color: 'text-tertiary-container', bg: 'bg-tertiary-container/10' },
  view: { icon: Eye, color: 'text-on-surface-variant', bg: 'bg-surface-container' },
  verification: { icon: BadgeCheck, color: 'text-primary', bg: 'bg-primary/10' },
};

export default function Notifications() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { notifications, markAllAsRead } = useNotifications();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login?redirectTo=%2Fnotifications');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      markAllAsRead();
    }
  }, [user, markAllAsRead]);

  const unread = notifications.filter((n) => !n.read);
  const read = notifications.filter((n) => n.read);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-body-lg text-outline">Loading notifications...</div>
      </div>
    );
  }

  if (!user) return null;

  const renderItem = (n) => {
    const { icon: Icon, color, bg } = iconMap[n.type];
    return (
      <div
        key={n.id}
        className={`flex items-start gap-3 p-4 card mb-2 ${!n.read ? 'border-l-4 border-l-primary' : ''}`}
      >
        <div className={`w-10 h-10 rounded-full ${bg} flex items-center justify-center shrink-0`}>
          <Icon className={`w-5 h-5 ${color}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-body-lg font-semibold text-on-surface">{n.title}</h3>
            {!n.read && <span className="w-2 h-2 rounded-full bg-secondary-container shrink-0 mt-2" />}
          </div>
          <p className="text-body-sm text-on-surface-variant mt-0.5">{n.body}</p>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-body-sm text-outline">{formatTimeAgo(n.createdAt)}</span>
            {n.listingId && (
              <Link
                to={`/listing/${n.listingId}`}
                className="text-body-sm text-primary font-medium hover:underline"
              >
                View listing
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-12 py-6">
      <PageHeader title="Notifications" subtitle={`${unread.length} unread`} />

      {notifications.length === 0 ? (
        <div className="card p-12 text-center">
          <BellOff className="w-12 h-12 text-outline mx-auto mb-3" />
          <p className="text-body-lg text-on-surface-variant">You're all caught up!</p>
        </div>
      ) : (
        <>
          {unread.length > 0 && (
            <div className="mb-4">
              <h2 className="text-label-bold text-on-surface uppercase tracking-wide mb-2">New</h2>
              {unread.map(renderItem)}
            </div>
          )}
          {read.length > 0 && (
            <div>
              <h2 className="text-label-bold text-on-surface uppercase tracking-wide mb-2">Earlier</h2>
              {read.map(renderItem)}
            </div>
          )}
        </>
      )}
    </div>
  );
}
