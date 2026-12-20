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
      <div className="grid grid-cols-2 gap-4 mb-6 text-left">
        <div className="card p-5 border border-ink/20 rounded-2xl shadow-xs bg-bg">
          <p className="text-body-xs font-medium text-ink/70 mb-1">Total Spent</p>
          <p className="font-display text-2xl font-bold text-ink">{formatPrice(totalSpent)}</p>
        </div>
        <div className="card p-5 border border-ink/20 rounded-2xl shadow-xs bg-bg">
          <p className="text-body-xs font-medium text-ink/70 mb-1">Total Earned</p>
          <p className="font-display text-2xl font-bold text-plum">{formatPrice(totalEarned)}</p>
        </div>
      </div>

      {/* Transaction table */}
      <div className="card overflow-hidden border border-ink/20 rounded-2xl shadow-xs bg-bg text-left">
        <div className="flex items-center gap-2 p-4 border-b border-ink/20 bg-ink/5">
          <ArrowUpDown className="w-4 h-4 text-ink/50" />
          <span className="text-body-sm font-semibold text-ink">All transactions</span>
        </div>

        {/* Desktop table */}
        <table className="hidden md:table w-full">
          <thead>
            <tr className="border-b border-ink/20 bg-ink/5">
              <th className="text-left p-3.5 text-[11px] font-bold text-ink/70 uppercase tracking-wider">Item</th>
              <th className="text-left p-3.5 text-[11px] font-bold text-ink/70 uppercase tracking-wider">Role</th>
              <th className="text-left p-3.5 text-[11px] font-bold text-ink/70 uppercase tracking-wider">Date</th>
              <th className="text-right p-3.5 text-[11px] font-bold text-ink/70 uppercase tracking-wider">Amount</th>
              <th className="text-right p-3.5 text-[11px] font-bold text-ink/70 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((t) => (
              <tr key={t.id} className="border-b border-ink/20 hover:bg-ink/10 transition-colors">
                <td className="p-3.5">
                  <div className="flex items-center gap-3">
                    <img src={t.listingImage} alt={t.listingTitle} className="w-12 h-12 rounded-xl object-cover border border-ink/20" />
                    <div>
                      <p className="text-body-sm font-bold text-ink">{t.listingTitle}</p>
                      <p className="text-body-xs text-ink/70">{t.otherPartyName}</p>
                    </div>
                  </div>
                </td>
                <td className="p-3.5">
                  <span className={`badge ${t.role === 'buyer' ? 'bg-mint/30 text-plum border border-ink/40' : 'bg-mint text-plum border border-plum'}`}>
                    {t.role === 'buyer' ? 'Bought' : 'Sold'}
                  </span>
                </td>
                <td className="p-3.5 text-body-sm text-ink/70">{formatDate(t.date)}</td>
                <td className="p-3.5 text-right text-body-md font-bold text-ink">{formatPrice(t.amount)}</td>
                <td className="p-3.5 text-right">
                  <span className={`badge ${t.status === 'completed' ? 'bg-mint text-plum border border-plum' : 'bg-mint/40 text-plum border border-ink/40'}`}>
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
            <div key={t.id} className="flex items-center gap-3 p-4 border-b border-ink/20">
              <img src={t.listingImage} alt={t.listingTitle} className="w-14 h-14 rounded-xl object-cover shrink-0 border border-ink/20" />
              <div className="flex-1 min-w-0">
                <p className="text-body-sm font-bold text-ink truncate">{t.listingTitle}</p>
                <p className="text-body-xs text-ink/70">
                  {t.role === 'buyer' ? 'Bought from' : 'Sold to'} {t.otherPartyName}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`badge ${t.status === 'completed' ? 'bg-mint text-plum border border-plum' : 'bg-mint/40 text-plum border border-ink/40'}`}>
                    {t.status}
                  </span>
                  <span className="text-body-xs text-ink/50">{formatDate(t.date)}</span>
                </div>
              </div>
              <span className="text-body-md font-bold text-ink shrink-0">{formatPrice(t.amount)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
