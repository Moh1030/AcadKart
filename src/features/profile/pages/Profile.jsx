import { useState, useEffect, useRef } from 'react';
import { Link, useParams, Navigate, useLocation } from 'react-router-dom';
import {
  BadgeCheck,
  Star,
  MapPin,
  Settings,
  Plus,
  Edit2,
  Package,
  ShoppingBag,
  CheckCircle,
  School,
  Phone as PhoneIcon,
  Mail,
  Lock,
  Flag,
  CreditCard,
  Gift,
  User as UserIcon,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useListings } from '@/features/listings/hooks/useListings';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import ProductCard from '@/features/listings/components/ProductCard';
import { formatPrice, formatDate, formatMonthYear } from '@/utils/format';
import { fetchUserDoc } from '@/features/auth/services/auth.service';
import { subscribeToVerificationRequest } from '@/features/auth/services/verification.service';
import { fetchListingsBySeller } from '@/features/listings/services/listings.service';
import { subscribeToTransactions } from '@/features/profile/services/transactions.service';
import { reportUser } from '@/features/chat/services/chat.service';
import ProfileSkeleton from '@/features/profile/components/ProfileSkeleton';
import ReportUserModal from '@/features/reports/components/ReportUserModal';
import MyTestimonialCard from '@/features/testimonials/components/MyTestimonialCard';
import CollegeAreaPicker from '@/features/auth/components/CollegeAreaPicker';
import { cleanCollegeName } from '@/utils/colleges';

function PrivateTag() {
  return (
    <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.08em] text-plum/60">
      <Lock className="w-3 h-3 shrink-0" strokeWidth={1.75} />
      Only you can see this
    </span>
  );
}

/** Pick ONLY explicitly allowed public fields for another user's profile. */
function toSafePublicProfile(doc, uid) {
  if (!doc) return null;
  return {
    id: doc.id || uid,
    name: doc.name || 'Student',
    avatarUrl: doc.avatarUrl || '',
    verified: doc.verified === true,
    college: doc.college || '',
    collegeState: doc.collegeState || '',
    collegeCity: doc.collegeCity || '',
    rating: typeof doc.rating === 'number' ? doc.rating : null,
    ratingCount: typeof doc.ratingCount === 'number' ? doc.ratingCount : 0,
    joinedAt: doc.joinedAt || null,
  };
}

export default function Profile() {
  const { id } = useParams();
  const { pathname, search } = useLocation();
  const { user, loading: authLoading, updateProfile, signOut } = useAuth();
  const { listings } = useListings();
  const { showToast } = useToast();

  const [tab, setTab] = useState('listings');
  const [otherTab, setOtherTab] = useState('active');
  const [editing, setEditing] = useState(false);

  const [name, setName] = useState('');
  const [fullName, setFullName] = useState('');
  const [college, setCollege] = useState('');
  const [collegeState, setCollegeState] = useState('');
  const [collegeCity, setCollegeCity] = useState('');
  const [phone, setPhone] = useState('');

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const didAutoEditRef = useRef(false);

  const isOwnProfile = Boolean(user) && (!id || id === 'me' || id === user.id);

  const [profileUser, setProfileUser] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [transactions, setTransactions] = useState([]);
  const [fetchedListings, setFetchedListings] = useState([]);

  // Auto-open edit form once when linked via /profile?edit=college
  useEffect(() => {
    if (!isOwnProfile || !profileUser || didAutoEditRef.current) return;
    const params = new URLSearchParams(search);
    if (params.get('edit') === 'college') {
      didAutoEditRef.current = true;
      setName(profileUser.name || '');
      setFullName(profileUser.fullName || '');
      setCollege(profileUser.college || '');
      setCollegeState(profileUser.collegeState || '');
      setCollegeCity(profileUser.collegeCity || '');
      setPhone(profileUser.phone || '');
      setEditing(true);
    }
  }, [isOwnProfile, profileUser, search]);

  // Reset transient state when switching profiles so stale data never flashes
  useEffect(() => {
    setProfileUser(null);
    setFetchedListings([]);
    setEditing(false);
    setOtherTab('active');
    setReportOpen(false);
    setReportReason('');

    if (authLoading) {
      setLoadingProfile(true);
      return;
    }

    if (!user) {
      setLoadingProfile(false);
      return;
    }

    if (isOwnProfile) {
      setProfileUser(user);
      setLoadingProfile(false);
      return;
    }

    if (!id) {
      setLoadingProfile(false);
      return;
    }

    let cancelled = false;
    setLoadingProfile(true);
    fetchUserDoc(id)
      .then((data) => {
        if (!cancelled) setProfileUser(toSafePublicProfile(data, id));
      })
      .catch(() => {
        if (!cancelled) setProfileUser(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingProfile(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, isOwnProfile, user, authLoading]);

  // Fetch another user's listings directly from Firestore
  useEffect(() => {
    if (isOwnProfile || !profileUser?.id) return;
    let cancelled = false;
    fetchListingsBySeller(profileUser.id)
      .then((list) => {
        if (!cancelled) setFetchedListings(list);
      })
      .catch(() => {
        if (!cancelled) setFetchedListings([]);
      });
    return () => {
      cancelled = true;
    };
  }, [isOwnProfile, profileUser?.id]);

  // Own profile transactions only
  useEffect(() => {
    if (!isOwnProfile || !user) {
      setTransactions([]);
      return;
    }
    const unsubscribe = subscribeToTransactions(
      user.id,
      (list) => setTransactions(list),
      () => setTransactions([])
    );
    return () => unsubscribe();
  }, [user, isOwnProfile]);

  const handleReportSubmit = async () => {
    if (!user || !profileUser || !reportReason.trim()) return;
    setReportSubmitting(true);
    try {
      await reportUser(user.id, profileUser.id, null, null, reportReason.trim());
      showToast('Report submitted. Our team will review it.', 'success');
      setReportOpen(false);
      setReportReason('');
    } catch {
      showToast("Couldn't submit report — please try again.", 'error');
    } finally {
      setReportSubmitting(false);
    }
  };

  if (authLoading || loadingProfile) {
    return <ProfileSkeleton />;
  }

  // Logged-out visitors cannot read user docs -> redirect to login
  if (!user) {
    return <Navigate to={`/login?redirectTo=${encodeURIComponent(pathname)}`} replace />;
  }

  // Guard against rendering stale own-user data while switching to another profile
  const expectedId = isOwnProfile ? user.id : id;
  if (!profileUser || profileUser.id !== expectedId) {
    if (!isOwnProfile) {
      return (
        <div className="page-container py-20 text-center">
          <h1 className="font-display text-3xl font-bold text-plum mb-4">Profile not found</h1>
          <p className="text-body-sm text-plum/70 mb-6">
            This student profile doesn&apos;t exist or couldn&apos;t be loaded.
          </p>
          <Link to="/" className="btn-secondary">Back to Home</Link>
        </div>
      );
    }
    return <ProfileSkeleton />;
  }

  // Merge fetched listings with context listings (context wins)
  const userListings = (() => {
    if (isOwnProfile) {
      return listings.filter((l) => l.sellerId === profileUser.id);
    }
    const contextMap = {};
    listings.forEach((l) => {
      if (l.sellerId === profileUser.id) contextMap[l.id] = l;
    });
    const merged = {};
    fetchedListings.forEach((l) => {
      merged[l.id] = l;
    });
    Object.values(contextMap).forEach((l) => {
      merged[l.id] = l;
    });
    return Object.values(merged);
  })();

  const soldListings = userListings.filter((l) => l.status === 'sold');
  const activeListings = userListings.filter((l) => !l.status || l.status === 'active');
  const sales = soldListings; // derived from seller's sold listings
  const purchases = transactions.filter((t) => t.role === 'buyer');
  const sellerTransactions = transactions.filter((t) => t.role === 'seller');

  const ownTabs = [
    { key: 'listings', label: 'My Listings', icon: Package, count: activeListings.length },
    { key: 'purchases', label: 'Purchases', icon: ShoppingBag, count: purchases.length },
    { key: 'sold', label: 'Sold', icon: CheckCircle, count: sales.length },
    { key: 'settings', label: 'Settings', icon: Settings, count: 0 },
  ];

  const showRating =
    typeof profileUser.rating === 'number' && profileUser.ratingCount > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="reading-container py-8"
    >
      {/* Profile header */}
      <div className="card p-6 md:p-8 border border-plum/20 rounded-[14px] mb-8 text-left">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          {profileUser.avatarUrl ? (
            <img
              src={profileUser.avatarUrl}
              alt={profileUser.name}
              className="w-20 h-20 rounded-full object-cover border border-plum/25 bg-mint shrink-0"
            />
          ) : (
            <div
              aria-hidden="true"
              className="w-20 h-20 rounded-full border border-plum/25 bg-mint flex items-center justify-center text-plum font-display text-2xl font-bold shrink-0"
            >
              {(profileUser.name || 'S').charAt(0).toUpperCase()}
            </div>
          )}

          <div className="flex-1 min-w-0 space-y-2.5 text-center sm:text-left">
            {editing && isOwnProfile ? (
              <div className="flex flex-col gap-3 items-center sm:items-start">
                <div className="w-full max-w-sm space-y-3">
                  <div>
                    <label className="text-body-xs font-semibold text-plum/70 mb-1 block">Display Name</label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="input-base !py-2"
                      placeholder="Public display name"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <label className="text-body-xs font-semibold text-plum/70">Full Legal Name</label>
                      <PrivateTag />
                    </div>
                    <input
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="input-base !py-2"
                      placeholder="Your full name"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <label className="text-body-xs font-semibold text-plum/70">Phone Number</label>
                      <PrivateTag />
                    </div>
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="input-base !py-2"
                      placeholder="Your phone number"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <label className="text-body-xs font-semibold text-plum/70">Email</label>
                      <PrivateTag />
                    </div>
                    <input
                      value={profileUser.email || ''}
                      disabled
                      className="input-base !py-2 opacity-60 cursor-not-allowed"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <CollegeAreaPicker
                      stateValue={collegeState}
                      cityValue={collegeCity}
                      collegeValue={college}
                      onChange={(next) => {
                        setCollegeState(next.collegeState);
                        setCollegeCity(next.collegeCity);
                        setCollege(next.college);
                      }}
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={async () => {
                      await updateProfile({
                        name,
                        fullName,
                        college: cleanCollegeName(college),
                        collegeState,
                        collegeCity,
                        phone,
                      });
                      setEditing(false);
                      showToast('Profile updated', 'success');
                    }}
                    className="btn-primary !py-2 !px-5 text-body-sm"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setName(profileUser.name || '');
                      setFullName(profileUser.fullName || '');
                      setCollege(profileUser.college || '');
                      setCollegeState(profileUser.collegeState || '');
                      setCollegeCity(profileUser.collegeCity || '');
                      setPhone(profileUser.phone || '');
                      setEditing(false);
                    }}
                    className="btn-secondary !py-2 !px-5 text-body-sm"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h1 className="font-display text-2xl font-bold text-plum tracking-tight">
                    {profileUser.name}
                  </h1>
                  {profileUser.verified && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-mint text-plum border border-plum/30 font-mono text-[11px] font-semibold uppercase tracking-[0.06em]">
                      <BadgeCheck className="w-3.5 h-3.5 text-plum shrink-0" strokeWidth={2} />
                      Verified
                    </span>
                  )}
                  {isOwnProfile && (
                    <button
                      type="button"
                      aria-label="Edit profile"
                      onClick={() => {
                        setName(profileUser.name || '');
                        setFullName(profileUser.fullName || '');
                        setCollege(profileUser.college || '');
                        setCollegeState(profileUser.collegeState || '');
                        setCollegeCity(profileUser.collegeCity || '');
                        setPhone(profileUser.phone || '');
                        setEditing(true);
                      }}
                      className="p-1.5 rounded-lg hover:bg-plum/10 text-plum/70 transition-colors"
                    >
                      <Edit2 className="w-4 h-4" strokeWidth={1.75} />
                    </button>
                  )}
                </div>

                {/* Safe public details (shown for both own and other profiles) */}
                {profileUser.college && (
                  <p className="flex items-center justify-center sm:justify-start gap-1.5 text-body-sm text-plum/80">
                    <School className="w-4 h-4 text-plum/60 shrink-0" strokeWidth={1.75} />
                    <span>
                      {profileUser.college}
                      {profileUser.collegeCity ? `, ${profileUser.collegeCity}` : ''}
                    </span>
                  </p>
                )}

                <div className="flex flex-wrap justify-center sm:justify-start items-center gap-x-4 gap-y-2 text-body-xs text-plum/70 pt-0.5 font-mono">
                  {showRating && (
                    <span className="inline-flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-plum text-plum" strokeWidth={1.75} />
                      {profileUser.rating.toFixed(1)} ({profileUser.ratingCount})
                    </span>
                  )}
                  {profileUser.joinedAt && (
                    <span>Member since {formatMonthYear(profileUser.joinedAt)}</span>
                  )}
                  <span>{activeListings.length} active</span>
                  <span>{sales.length} sold</span>
                </div>

                {/* Private account details — OWN PROFILE ONLY */}
                {isOwnProfile && (
                  <div className="pt-4 mt-3 border-t border-plum/15 space-y-2 text-left">
                    {profileUser.fullName && (
                      <div className="flex flex-wrap items-center justify-between gap-2 text-body-sm text-plum/80">
                        <span className="inline-flex items-center gap-2">
                          <UserIcon className="w-3.5 h-3.5 text-plum/60 shrink-0" strokeWidth={1.75} />
                          {profileUser.fullName}
                        </span>
                        <PrivateTag />
                      </div>
                    )}
                    {profileUser.email && (
                      <div className="flex flex-wrap items-center justify-between gap-2 text-body-sm text-plum/80">
                        <span className="inline-flex items-center gap-2">
                          <Mail className="w-3.5 h-3.5 text-plum/60 shrink-0" strokeWidth={1.75} />
                          {profileUser.email}
                        </span>
                        <PrivateTag />
                      </div>
                    )}
                    {profileUser.phone && (
                      <div className="flex flex-wrap items-center justify-between gap-2 text-body-sm text-plum/80">
                        <span className="inline-flex items-center gap-2">
                          <PhoneIcon className="w-3.5 h-3.5 text-plum/60 shrink-0" strokeWidth={1.75} />
                          {profileUser.phone}
                        </span>
                        <PrivateTag />
                      </div>
                    )}
                    {profileUser.collegeIdNo && (
                      <div className="flex flex-wrap items-center justify-between gap-2 text-body-sm text-plum/80">
                        <span className="inline-flex items-center gap-2">
                          <CreditCard className="w-3.5 h-3.5 text-plum/60 shrink-0" strokeWidth={1.75} />
                          College ID: {profileUser.collegeIdNo}
                        </span>
                        <PrivateTag />
                      </div>
                    )}
                    {profileUser.referralCode && (
                      <div className="flex flex-wrap items-center justify-between gap-2 text-body-sm text-plum/80">
                        <span className="inline-flex items-center gap-2">
                          <Gift className="w-3.5 h-3.5 text-plum/60 shrink-0" strokeWidth={1.75} />
                          Referral: {profileUser.referralCode}
                        </span>
                        <PrivateTag />
                      </div>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-body-sm text-plum/80">
                      <span className="inline-flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-plum/60 shrink-0" strokeWidth={1.75} />
                        {profileUser.location?.label || 'Location not set'}
                      </span>
                      <PrivateTag />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {isOwnProfile ? (
            <div className="flex sm:flex-col gap-2 shrink-0">
              <button onClick={signOut} className="btn-secondary !py-2 !px-4 text-body-sm">
                Sign Out
              </button>
              <Link to="/transactions" className="btn-link text-xs justify-center">
                Transactions
              </Link>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="btn-secondary !py-2 !px-4 text-body-sm shrink-0"
            >
              <Flag className="w-4 h-4" strokeWidth={1.75} />
              Report user
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      {isOwnProfile ? (
        <div className="bg-mint/25 border border-plum/20 p-1 rounded-full flex gap-1 overflow-x-auto no-scrollbar mb-8 max-w-xl">
          {ownTabs.map(({ key, label, icon: Icon, count }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-2 px-4 py-2 text-body-sm font-semibold rounded-full transition-colors whitespace-nowrap ${
                tab === key ? 'bg-plum text-cream' : 'text-plum/70 hover:text-plum'
              }`}
            >
              <Icon className="w-4 h-4" strokeWidth={1.75} />
              {label}
              {count > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                    tab === key ? 'bg-cream text-plum' : 'bg-plum/10 text-plum'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          ))}
        </div>
      ) : (
        <div className="bg-mint/25 border border-plum/20 p-1 rounded-full inline-flex gap-1 mb-8">
          <button
            type="button"
            onClick={() => setOtherTab('active')}
            className={`px-4 py-2 text-body-sm font-semibold rounded-full transition-colors whitespace-nowrap ${
              otherTab === 'active' ? 'bg-plum text-cream' : 'text-plum/70 hover:text-plum'
            }`}
          >
            Active ({activeListings.length})
          </button>
          <button
            type="button"
            onClick={() => setOtherTab('sold')}
            className={`px-4 py-2 text-body-sm font-semibold rounded-full transition-colors whitespace-nowrap ${
              otherTab === 'sold' ? 'bg-plum text-cream' : 'text-plum/70 hover:text-plum'
            }`}
          >
            Sold ({sales.length})
          </button>
        </div>
      )}

      {/* Tab content */}
      {!isOwnProfile ? (
        <div className="text-left">
          {otherTab === 'active' ? (
            activeListings.length > 0 ? (
              <div className="product-grid">
                {activeListings.map((l) => (
                  <ProductCard key={l.id} listing={l} />
                ))}
              </div>
            ) : (
              <div className="card p-12 text-center">
                <p className="text-body-sm text-plum/70">No active listings</p>
              </div>
            )
          ) : sales.length > 0 ? (
            <div className="product-grid">
              {sales.map((l) => (
                <ProductCard key={l.id} listing={l} />
              ))}
            </div>
          ) : (
            <div className="card p-12 text-center">
              <p className="text-body-sm text-plum/70">No sold items yet</p>
            </div>
          )}
        </div>
      ) : tab === 'listings' ? (
        <div className="text-left space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-plum">Active Listings</h2>
            <Link to="/sell" className="btn-primary !py-2 !px-4 text-body-sm">
              <Plus className="w-4 h-4" strokeWidth={1.75} /> Post New Ad
            </Link>
          </div>
          {activeListings.length > 0 ? (
            <div className="product-grid">
              {activeListings.map((l) => (
                <ProductCard key={l.id} listing={l} />
              ))}
            </div>
          ) : (
            <div className="card p-12 text-center">
              <p className="text-body-md text-plum/70 mb-4">No active listings yet</p>
              <Link to="/sell" className="btn-primary">Post your first ad</Link>
            </div>
          )}
          {sales.length > 0 && (
            <div className="pt-12 border-t border-plum/20">
              <h3 className="font-display text-2xl font-bold text-plum mb-6">Sold Items</h3>
              <div className="product-grid">
                {sales.map((l) => (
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
          <h2 className="font-display text-2xl font-bold text-plum">Sold Items</h2>
          {sales.length > 0 ? (
            <div className="product-grid">
              {sales.map((l) => (
                <ProductCard key={l.id} listing={l} />
              ))}
            </div>
          ) : (
            <div className="card p-16 text-center">
              <p className="text-body-md text-plum/70">No items sold yet</p>
            </div>
          )}
          {sellerTransactions.length > 0 && (
            <div className="pt-8 border-t border-plum/20">
              <h3 className="text-body-lg font-bold text-plum mb-4">Sale History</h3>
              <TransactionList items={sellerTransactions} />
            </div>
          )}
        </div>
      ) : (
        <SettingsPanel user={profileUser} />
      )}

      {!isOwnProfile && (
        <ReportUserModal
          isOpen={reportOpen}
          onClose={() => setReportOpen(false)}
          otherParty={profileUser}
          reportReason={reportReason}
          setReportReason={setReportReason}
          reportSubmitting={reportSubmitting}
          onSubmit={handleReportSubmit}
        />
      )}
    </motion.div>
  );
}

function TransactionList({ items }) {
  if (items.length === 0) {
    return (
      <div className="card p-16 text-center">
        <p className="text-body-md text-plum/70">No transactions yet</p>
      </div>
    );
  }
  return (
    <div className="card overflow-hidden text-left">
      {items.map((t, i) => (
        <div
          key={t.id}
          className={`flex items-center gap-4 p-5 ${i < items.length - 1 ? 'border-b border-plum/20' : ''}`}
        >
          <img src={t.listingImage} alt={t.listingTitle} className="w-14 h-14 rounded-xl object-cover shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-body-md font-bold text-plum truncate">{t.listingTitle}</p>
            <p className="text-body-xs text-plum/50 mt-0.5">
              {t.role === 'buyer' ? 'Bought from' : 'Sold to'} {t.otherPartyName} • {formatDate(t.date)}
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-body-lg font-bold text-plum">{formatPrice(t.amount)}</p>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mt-1 ${
                t.status === 'completed'
                  ? 'bg-mint text-plum border border-plum'
                  : 'bg-mint/30 text-plum border border-plum/40'
              }`}
            >
              {t.status}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function SettingsPanel({ user }) {
  const [reqStatus, setReqStatus] = useState(null);

  useEffect(() => {
    if (!user?.id || user.verified) {
      setReqStatus(null);
      return;
    }
    const unsub = subscribeToVerificationRequest(user.id, (req) => {
      setReqStatus(req?.status || null);
    });
    return () => unsub();
  }, [user?.id, user?.verified]);

  return (
    <div>
    <div className="card p-8 space-y-8 text-left">
      <div>
        <h3 className="font-display text-xl font-bold text-plum mb-4">Account Settings</h3>
        <div className="space-y-3">
          {[
            'Email notifications',
            'Show my profile publicly',
            'Auto-mark messages as seen',
          ].map((label) => (
            <div key={label} className="flex items-center justify-between p-4 rounded-xl bg-plum/5 border border-plum/20">
              <span className="text-body-sm font-semibold text-plum">{label}</span>
              <input type="checkbox" defaultChecked className="w-5 h-5 accent-plum cursor-pointer" />
            </div>
          ))}
        </div>
      </div>
      <div className="pt-6 border-t border-plum/20">
        <h3 className="font-display text-xl font-bold text-plum mb-4">College Verification</h3>
        {user.verified ? (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-mint border border-plum text-plum">
            <BadgeCheck className="w-5 h-5 text-plum" strokeWidth={1.75} />
            <span className="text-body-sm font-bold">
              Verified College Account{user.college ? ` — ${user.college}` : ''}
            </span>
          </div>
        ) : reqStatus === 'approved' ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-plum text-cream">
            <span className="text-body-sm font-semibold">
              Your ID request is approved — waiting for account activation.
              {import.meta.env.DEV && (
                <span className="block font-mono text-[11px] text-cream/80 mt-1">
                  DEV: set users/{user.id}.verified = true (boolean) in Firestore Console.
                </span>
              )}
            </span>
            <Link to="/verify" className="px-4 py-2 rounded-full bg-mint text-plum font-semibold text-body-xs shrink-0 text-center">
              Check status
            </Link>
          </div>
        ) : reqStatus === 'pending' ? (
          <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-mint/40 border border-plum/40 text-plum">
            <span className="text-body-sm font-bold">Your college ID is under review</span>
            <Link to="/verify" className="btn-secondary !py-2 !px-4 text-body-sm shrink-0">
              View status
            </Link>
          </div>
        ) : reqStatus === 'rejected' ? (
          <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-plum text-cream">
            <span className="text-body-sm font-semibold">Your last ID photo was rejected — please resubmit</span>
            <Link to="/verify" className="px-4 py-2 rounded-full bg-mint text-plum font-semibold text-body-xs shrink-0">
              Resubmit
            </Link>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-mint/40 border border-plum/40 text-plum">
            <span className="text-body-sm font-bold">Your college account isn&apos;t verified yet</span>
            <Link to="/verify" className="btn-primary !py-2 !px-4 text-body-sm shrink-0">
              Verify now
            </Link>
          </div>
        )}
      </div>
    </div>
    <MyTestimonialCard user={user} />
    </div>
  );
}
