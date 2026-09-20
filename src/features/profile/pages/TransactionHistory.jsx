import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowUpDown } from 'lucide-react';
import { formatPrice, formatDate } from '@/utils/format';
import { PageHeader } from '@/components/layout/Breadcrumbs';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useEffect, useState } from 'react';
import { subscribeToTransactions } from '@/features/profile/services/transactions.service';


export default function TransactionHistory() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loadingTransactions, setLoadingTransactions] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login?redirectTo=%2Ftransactions');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!user) return;
    const unsubscribe = subscribeToTransactions(
      user.id,
      (list) => {
        setTransactions(list);
        setLoadingTransactions(false);
      },
      (err) => {
        console.error('Failed to load transactions:', err);
        setLoadingTransactions(false);
      }
    );
    return () => unsubscribe();
  }, [user]);

  const totalSpent = transactions
    .filter((t) => t.role === 'buyer' && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalEarned = transactions
    .filter((t) => t.role === 'seller' && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);

  if (loading || loadingTransactions) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-body-lg text-outline">Loading transactions...</div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-12 py-6">
      <Link to="/profile" className="btn-ghost !px-2 mb-2 text-body-sm">
        <ArrowLeft className="w-4 h-4" /> Back to Profile
      </Link>
      <PageHeader title="Transaction History" subtitle="Your past purchases and sales" />

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="card p-4">
          <p className="text-body-sm text-on-surface-variant mb-1">Total Spent</p>
          <p className="text-price-display text-on-surface">{formatPrice(totalSpent)}</p>
        </div>
        <div className="card p-4">
          <p className="text-body-sm text-on-surface-variant mb-1">Total Earned</p>
          <p className="text-price-display text-tertiary-container">{formatPrice(totalEarned)}</p>
        </div>
      </div>

      {/* Transaction table */}
      <div className="card overflow-hidden">
        <div className="flex items-center gap-2 p-3 border-b border-outline-variant/30 bg-surface-container-low">
          <ArrowUpDown className="w-4 h-4 text-outline" />
          <span className="text-body-sm font-medium text-on-surface-variant">All transactions</span>
        </div>

        {/* Desktop table */}
        <table className="hidden md:table w-full">
          <thead>
            <tr className="border-b border-outline-variant/30">
              <th className="text-left p-3 text-label-bold text-on-surface-variant uppercase">Item</th>
              <th className="text-left p-3 text-label-bold text-on-surface-variant uppercase">Role</th>
              <th className="text-left p-3 text-label-bold text-on-surface-variant uppercase">Date</th>
              <th className="text-right p-3 text-label-bold text-on-surface-variant uppercase">Amount</th>
              <th className="text-right p-3 text-label-bold text-on-surface-variant uppercase">Status</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((t) => (
              <tr key={t.id} className="border-b border-outline-variant/20 hover:bg-surface-container-low transition-colors">
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <img src={t.listingImage} alt={t.listingTitle} className="w-12 h-12 rounded-btn object-cover" />
                    <div>
                      <p className="text-body-lg font-medium text-on-surface">{t.listingTitle}</p>
                      <p className="text-body-sm text-on-surface-variant">{t.otherPartyName}</p>
                    </div>
                  </div>
                </td>
                <td className="p-3">
                  <span className={`badge ${t.role === 'buyer' ? 'bg-primary/10 text-primary' : 'bg-tertiary-container/10 text-tertiary-container'}`}>
                    {t.role === 'buyer' ? 'Bought' : 'Sold'}
                  </span>
                </td>
                <td className="p-3 text-body-sm text-on-surface-variant">{formatDate(t.date)}</td>
                <td className="p-3 text-right text-price-display text-on-surface">{formatPrice(t.amount)}</td>
                <td className="p-3 text-right">
                  <span className={`badge ${t.status === 'completed' ? 'bg-tertiary-container/10 text-tertiary-container' : 'bg-secondary-container/10 text-secondary'}`}>
                    {t.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Mobile list */}
        <div className="md:hidden">
          {transactions.map((t) => (
            <div key={t.id} className="flex items-center gap-3 p-3 border-b border-outline-variant/20">
              <img src={t.listingImage} alt={t.listingTitle} className="w-14 h-14 rounded-btn object-cover shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-body-lg font-medium text-on-surface truncate">{t.listingTitle}</p>
                <p className="text-body-sm text-on-surface-variant">
                  {t.role === 'buyer' ? 'Bought from' : 'Sold to'} {t.otherPartyName}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`badge ${t.status === 'completed' ? 'bg-tertiary-container/10 text-tertiary-container' : 'bg-secondary-container/10 text-secondary'}`}>
                    {t.status}
                  </span>
                  <span className="text-body-sm text-outline">{formatDate(t.date)}</span>
                </div>
              </div>
              <span className="text-price-display text-on-surface shrink-0">{formatPrice(t.amount)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
