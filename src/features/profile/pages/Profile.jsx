import { useState, useEffect } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { BadgeCheck, Star, MapPin, Settings, Plus, Edit2, Package, ShoppingBag, CheckCircle, School, Phone as PhoneIcon } from 'lucide-react';
import { useListings } from '@/features/listings/hooks/useListings';
import { useAuth } from '@/features/auth/hooks/useAuth';
import ProductCard from '@/features/listings/components/ProductCard';
import { formatPrice, formatDate } from '@/utils/format';
import { fetchUserDoc } from '@/features/auth/services/auth.service';
import { fetchListingsBySeller } from '@/features/listings/services/listings.service';
import { subscribeToTransactions } from '@/features/profile/services/transactions.service';
import ProfileSkeleton from '@/features/profile/components/ProfileSkeleton';

import { motion } from 'framer-motion';

export default function Profile() {
  const { id } = useParams();
  const { user, updateProfile, signOut } = useAuth();
  const { listings } = useListings();
  const [tab, setTab] = useState('listings');
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [college, setCollege] = useState(user?.college || '');
  const [phone, setPhone] = useState(user?.phone || '');

  const isOwnProfile = !id || id === 'me' || id === user?.id;

  const [profileUser, setProfileUser] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [transactions, setTransactions] = useState([]);
  const [fetchedListings, setFetchedListings] = useState([]);

  useEffect(() => {
    if (isOwnProfile) {
      setProfileUser(user);
      setLoadingProfile(false);
      return;
    }
    if (!id) {
      setLoadingProfile(false);
      return;
    }
    setLoadingProfile(true);
    fetchUserDoc(id)
      .then((data) => {
        setProfileUser(data);
      })
      .catch((err) => {
        console.error('Failed to load user profile:', err);
        setProfileUser(null);
      })
      .finally(() => {
        setLoadingProfile(false);
      });
  }, [id, isOwnProfile, user]);

  // For other users, fetch listings from Firestore directly
  useEffect(() => {
    if (isOwnProfile || !profileUser) return;
    fetchListingsBySeller(profileUser.id)
      .then((list) => setFetchedListings(list))
      .catch((err) => console.error('Failed to fetch user listings:', err));
  }, [isOwnProfile, profileUser]);

  useEffect(() => {
    if (!isOwnProfile || !user) {
      setTransactions([]);
      return;
    }
    const unsubscribe = subscribeToTransactions(
      user.id,
      (list) => {
        setTransactions(list);
      },
      (err) => {
        console.error('Failed to load user transactions:', err);
      }
    );
    return () => unsubscribe();
  }, [user, isOwnProfile]);

  if (loadingProfile) {
    return <ProfileSkeleton />;
  }

  if (!profileUser) {
    if (isOwnProfile) {
      return <Navigate to="/login" replace />;
    }
    return (
      <div className="max-w-7xl mx-auto px-6 py-20 text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">User not found</h1>
        <Link to="/" className="btn-secondary">Back to Home</Link>
      </div>
    );
  }

  // Merge fetched listings with context listings (context wins)
  const userListings = (() => {
    if (isOwnProfile) {
      return listings.filter((l) => l.sellerId === profileUser.id);
    }
    // For other users: start with fetched listings, override with context versions
    const contextMap = {};
    listings.forEach((l) => { if (l.sellerId === profileUser.id) contextMap[l.id] = l; });
    const merged = {};
    fetchedListings.forEach((l) => { merged[l.id] = l; });
    Object.values(contextMap).forEach((l) => { merged[l.id] = l; });
    return Object.values(merged);
  })();
  const soldListings = userListings.filter((l) => l.status === 'sold');
  const activeListings = userListings.filter((l) => l.status === 'active');
  const purchases = transactions.filter((t) => t.role === 'buyer');

  const tabs = [
    { key: 'listings', label: 'My Listings', icon: Package, count: activeListings.length },
    { key: 'purchases', label: 'Purchases', icon: ShoppingBag, count: purchases.length },
    { key: 'sold', label: 'Sold', icon: CheckCircle, count: soldListings.length },
    { key: 'settings', label: 'Settings', icon: Settings, count: 0 },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-4xl mx-auto px-6 py-8"
    >
      {/* Profile header */}
      <div className="card p-6 md:p-8 bg-white border border-slate-200/80 shadow-xs rounded-2xl mb-8 text-left">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <img
            src={profileUser.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120'}
            alt={profileUser.name}
            className="w-20 h-20 rounded-full object-cover border-2 border-white shadow-xs"
          />
          <div className="flex-1 space-y-2 text-center sm:text-left">
            {editing && isOwnProfile ? (
              <div className="flex flex-col gap-3 items-center sm:items-start">
                <div className="w-full max-w-sm space-y-2.5">
                  <div>
                    <label className="text-body-xs font-semibold text-slate-600 mb-1 block">Full Name</label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="input-base !py-2"
                      placeholder="Your name"
                    />
                  </div>
                  <div>
                    <label className="text-body-xs font-semibold text-slate-600 mb-1 block">College / University</label>
                    <input
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      className="input-base !py-2"
                      placeholder="Your college"
                    />
                  </div>
                  <div>
                    <label className="text-body-xs font-semibold text-slate-600 mb-1 block">Phone Number</label>
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="input-base !py-2"
                      placeholder="Your phone number"
                    />
                  </div>
                  <div>
                    <label className="text-body-xs font-semibold text-slate-600 mb-1 block">Email</label>
                    <input
                      value={profileUser.email}
                      disabled
                      className="input-base !py-2 opacity-60 cursor-not-allowed"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={async () => {
                      await updateProfile({ name, college, phone });
                      setEditing(false);
                    }}
                    className="btn-primary !py-2 !px-5 text-body-sm rounded-xl"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setName(profileUser.name);
                      setCollege(profileUser.college);
                      setPhone(profileUser.phone || '');
                      setEditing(false);
                    }}
                    className="btn-secondary !py-2 !px-5 text-body-sm rounded-xl"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">{profileUser.name}</h1>
                {profileUser.verified && <BadgeCheck className="w-5 h-5 text-indigo-600" />}
                {isOwnProfile && (
                  <button
                    onClick={() => {
                      setName(profileUser.name);
                      setCollege(profileUser.college);
                      setPhone(profileUser.phone || '');
                      setEditing(true);
                    }}
                    className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-500 transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
            <p className="text-body-sm text-slate-500">{profileUser.email}</p>
            {!editing && profileUser.college && (
              <p className="flex items-center justify-center sm:justify-start gap-1.5 text-body-sm text-slate-600">
                <School className="w-3.5 h-3.5 text-slate-400" />
                {profileUser.college}
              </p>
            )}
            {!editing && profileUser.phone && (
              <p className="flex items-center justify-center sm:justify-start gap-1.5 text-body-sm text-slate-600">
                <PhoneIcon className="w-3.5 h-3.5 text-slate-400" />
                {profileUser.phone}
              </p>
            )}
            <div className="flex flex-wrap justify-center sm:justify-start items-center gap-4 text-body-xs text-slate-500 pt-1">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {profileUser.location?.label || 'Location not set'}
              </span>
              <span className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {profileUser.rating ?? 5.0} ({profileUser.ratingCount ?? 0} reviews)
              </span>
              <span>Joined {formatDate(profileUser.joinedAt)}</span>
            </div>
          </div>
          {isOwnProfile && (
            <button onClick={signOut} className="btn-secondary !py-2.5 !px-5 text-body-sm rounded-xl">
              Sign Out
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      {isOwnProfile && (
        <div className="bg-slate-100 p-1 rounded-2xl flex gap-1 overflow-x-auto no-scrollbar mb-8 max-w-xl">
          {tabs.map(({ key, label, icon: Icon, count }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-2 px-4 py-2 text-body-sm font-semibold rounded-xl transition-all whitespace-nowrap ${tab === key
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
                }`}
            >
              <Icon className="w-4 h-4" />
              {label}
              {count > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold">{count}</span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Tab content */}
      {!isOwnProfile ? (
        <div className="text-left">
          <h2 className="font-display text-2xl font-bold text-slate-900 mb-6">Listings by {profileUser.name}</h2>
          {activeListings.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
              {activeListings.map((l) => (
                <ProductCard key={l.id} listing={l} />
              ))}
            </div>
          ) : (
            <p className="text-body-sm text-slate-500">No active listings</p>
          )}
        </div>
      ) : tab === 'listings' ? (
        <div className="text-left space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-slate-900">Active Listings</h2>
            <Link to="/sell" className="btn-primary !py-2 !px-4 text-body-sm rounded-xl">
              <Plus className="w-4 h-4" /> Post New Ad
            </Link>
          </div>
          {activeListings.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
              {activeListings.map((l) => (
                <ProductCard key={l.id} listing={l} />
              ))}
            </div>
          ) : (
            <div className="card p-12 text-center bg-white border border-slate-200/80 rounded-2xl">
              <p className="text-body-md text-slate-500 mb-4">No active listings yet</p>
              <Link to="/sell" className="btn-primary rounded-xl">Post your first ad</Link>
            </div>
          )}
          {soldListings.length > 0 && (
            <div className="pt-12 border-t border-slate-200/60">
              <h3 className="font-display text-2xl font-bold text-slate-900 mb-6">Sold Items</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                {soldListings.map((l) => (
                  <ProductCard key={l.id} listing={l} />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : tab === 'purchases' ? (
        <TransactionList items={purchases} />
      ) : tab === 'sold' ? (
        <div className="text-left space-y-6">
          <h2 className="font-display text-2xl font-bold text-slate-900">Sold Items</h2>
          {soldListings.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
              {soldListings.map((l) => (
                <ProductCard key={l.id} listing={l} />
              ))}
            </div>
          ) : (
            <div className="card p-16 text-center bg-white border border-slate-200/80 rounded-2xl">
              <p className="text-body-md text-slate-500">No items sold yet</p>
            </div>
          )}
          {sales.length > 0 && (
            <div className="pt-8 border-t border-slate-200/60">
              <h3 className="text-body-lg font-bold text-slate-900 mb-4">Sale History</h3>
              <TransactionList items={sales} />
            </div>
          )}
        </div>
      ) : (
        <SettingsPanel user={profileUser} />
      )}
    </motion.div>
  );
}

function TransactionList({ items }) {
  if (items.length === 0) {
    return (
      <div className="card p-16 text-center bg-white border border-slate-200/80 rounded-2xl">
        <p className="text-body-md text-slate-500">No transactions yet</p>
      </div>
    );
  }
  return (
    <div className="card overflow-hidden bg-white border border-slate-200/80 rounded-2xl shadow-xs text-left">
      {items.map((t, i) => (
        <div
          key={t.id}
          className={`flex items-center gap-4 p-5 ${i < items.length - 1 ? 'border-b border-slate-100' : ''}`}
        >
          <img src={t.listingImage} alt={t.listingTitle} className="w-14 h-14 rounded-xl object-cover shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-body-md font-bold text-slate-900 truncate">{t.listingTitle}</p>
            <p className="text-body-xs text-slate-400 mt-0.5">
              {t.role === 'buyer' ? 'Bought from' : 'Sold to'} {t.otherPartyName} • {formatDate(t.date)}
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-body-lg font-bold text-slate-900">{formatPrice(t.amount)}</p>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mt-1 ${t.status === 'completed'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                : 'bg-indigo-50 text-indigo-700 border border-indigo-100'
              }`}>
              {t.status}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function SettingsPanel({ user }) {
  return (
    <div className="card p-8 bg-white border border-slate-200/80 rounded-2xl space-y-8 text-left shadow-xs">
      <div>
        <h3 className="font-display text-xl font-bold text-slate-900 mb-4">Account Settings</h3>
        <div className="space-y-3">
          {[
            'Email notifications',
            'Show my profile publicly',
            'Auto-mark messages as seen',
          ].map((label) => (
            <div key={label} className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200/60">
              <span className="text-body-sm font-semibold text-slate-900">{label}</span>
              <input type="checkbox" defaultChecked className="w-5 h-5 accent-indigo-600 cursor-pointer" />
            </div>
          ))}
        </div>
      </div>
      <div className="pt-6 border-t border-slate-200/60">
        <h3 className="font-display text-xl font-bold text-slate-900 mb-4">College Verification</h3>
        {user.verified ? (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-50/60 border border-emerald-100 text-emerald-800">
            <BadgeCheck className="w-5 h-5 text-emerald-600" />
            <span className="text-body-sm font-bold">
              Verified College Account{user.college ? ` — ${user.college}` : ''}
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-amber-50/60 border border-amber-100 text-amber-800">
            <span className="text-body-sm font-bold">Your college account isn't verified yet</span>
            <Link to="/verify" className="btn-primary !py-2 !px-4 text-body-sm rounded-xl shrink-0">
              Verify now
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
