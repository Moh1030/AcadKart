import { Link, useNavigate } from 'react-router-dom';
import { MessageCircle, TrendingDown, CheckCircle, Eye, BadgeCheck, BellOff } from 'lucide-react';
import { formatTimeAgo } from '@/utils/format';
import { PageHeader } from '@/components/layout/Breadcrumbs';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useNotifications } from '@/features/notifications/hooks/useNotifications';

import { useEffect } from 'react';

const iconMap = {
  message: { icon: MessageCircle, color: 'text-indigo-600', bg: 'bg-indigo-50' },
  price_drop: { icon: TrendingDown, color: 'text-amber-600', bg: 'bg-amber-50' },
  sold: { icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  view: { icon: Eye, color: 'text-slate-600', bg: 'bg-slate-100' },
  verification: { icon: BadgeCheck, color: 'text-indigo-600', bg: 'bg-indigo-50' },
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
        <div className="text-body-lg text-slate-400">Loading notifications...</div>
      </div>
    );
  }

  if (!user) return null;

  const renderItem = (n) => {
    const { icon: Icon, color, bg } = iconMap[n.type];
    return (
      <div
        key={n.id}
        className={`flex items-start gap-3.5 p-4 card mb-2 bg-white border border-slate-200/80 rounded-2xl shadow-xs text-left ${!n.read ? 'border-l-4 border-l-indigo-600' : ''}`}
      >
        <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
          <Icon className={`w-5 h-5 ${color}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-body-sm font-bold text-slate-900">{n.title}</h3>
            {!n.read && <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0 mt-1.5" />}
          </div>
          <p className="text-body-xs text-slate-600 mt-0.5 leading-relaxed">{n.body}</p>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-[11px] text-slate-400 font-medium">{formatTimeAgo(n.createdAt)}</span>
            {n.listingId && (
              <Link
                to={`/listing/${n.listingId}`}
                className="text-[11px] text-indigo-600 font-bold hover:underline"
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
        <div className="card p-12 text-center bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <BellOff className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-body-md font-semibold text-slate-600">You're all caught up!</p>
        </div>
      ) : (
        <>
          {unread.length > 0 && (
            <div className="mb-4">
              <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">New</h2>
              {unread.map(renderItem)}
            </div>
          )}
          {read.length > 0 && (
            <div>
              <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Earlier</h2>
              {read.map(renderItem)}
            </div>
          )}
        </>
      )}
    </div>
  );
}
