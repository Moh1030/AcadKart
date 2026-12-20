import { Link, useNavigate } from 'react-router-dom';
import { MessageCircle, TrendingDown, CheckCircle, Eye, BadgeCheck, BellOff } from 'lucide-react';
import { formatTimeAgo } from '@/utils/format';
import { PageHeader } from '@/components/layout/Breadcrumbs';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useNotifications } from '@/features/notifications/hooks/useNotifications';
import EmptyIllustration from '@/components/ui/EmptyIllustration';

import { useEffect } from 'react';

const iconMap = {
  message: { icon: MessageCircle, color: 'text-plum', bg: 'bg-mint/30' },
  price_drop: { icon: TrendingDown, color: 'text-plum', bg: 'bg-mint/40' },
  sold: { icon: CheckCircle, color: 'text-plum', bg: 'bg-mint' },
  view: { icon: Eye, color: 'text-plum/70', bg: 'bg-plum/5' },
  verification: { icon: BadgeCheck, color: 'text-plum', bg: 'bg-mint/30' },
  rsvp: { icon: CheckCircle, color: 'text-plum', bg: 'bg-mint' },
  connect: { icon: MessageCircle, color: 'text-plum', bg: 'bg-mint/35' },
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
        <div className="text-body-lg text-plum/50">Loading notifications...</div>
      </div>
    );
  }

  if (!user) return null;

  const renderItem = (n) => {
    const { icon: Icon, color, bg } = iconMap[n.type] || iconMap.message;
    return (
      <div
        key={n.id}
        className={`flex items-start gap-3.5 p-4 card mb-2 text-left ${!n.read ? 'border-l-4 border-l-plum bg-mint/20' : ''}`}
      >
        <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
          <Icon className={`w-5 h-5 ${color}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-body-sm font-bold text-plum">{n.title}</h3>
            {!n.read && <span className="w-2 h-2 rounded-full bg-plum shrink-0 mt-1.5" />}
          </div>
          <p className="text-body-xs text-plum/70 mt-0.5 leading-relaxed">{n.body}</p>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-[11px] text-plum/50 font-medium">{formatTimeAgo(n.createdAt)}</span>
            {n.listingId && (
              <Link
                to={`/listing/${n.listingId}`}
                className="text-[11px] text-plum font-bold hover:underline"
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
    <div className="max-w-3xl mx-auto px-4 md:px-12 py-6 text-left">
      <PageHeader title="Notifications" subtitle={`${unread.length} unread`} />

      {notifications.length === 0 ? (
        <div className="card p-12 text-center">
          <EmptyIllustration type="notifications" className="w-28 h-24 mb-3" />
          <p className="font-display font-bold text-body-lg text-plum">You&apos;re all caught up!</p>
          <p className="text-body-xs text-plum/65 mt-1">New messages, offers, and RSVPs will appear here.</p>
        </div>
      ) : (
        <>
          {unread.length > 0 && (
            <div className="mb-4">
              <h2 className="text-xs font-bold text-plum/70 uppercase tracking-wider mb-2">New</h2>
              {unread.map(renderItem)}
            </div>
          )}
          {read.length > 0 && (
            <div>
              <h2 className="text-xs font-bold text-plum/70 uppercase tracking-wider mb-2">Earlier</h2>
              {read.map(renderItem)}
            </div>
          )}
        </>
      )}
    </div>
  );
}
