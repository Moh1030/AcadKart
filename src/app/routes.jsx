import { lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { Store } from 'lucide-react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

// Lazy load pages
const Home = lazy(() => import('@/features/listings/pages/Home'));
const SearchResults = lazy(() => import('@/features/listings/pages/SearchResults'));
const ProductDetail = lazy(() => import('@/features/listings/pages/ProductDetail'));
const Chat = lazy(() => import('@/features/chat/pages/Chat'));
const Profile = lazy(() => import('@/features/profile/pages/Profile'));
const Wishlist = lazy(() => import('@/features/listings/pages/Wishlist'));
const Notifications = lazy(() => import('@/features/notifications/pages/Notifications'));
const TransactionHistory = lazy(() => import('@/features/profile/pages/TransactionHistory'));
const PostAd = lazy(() => import('@/features/listings/pages/PostAd'));
const Login = lazy(() => import('@/features/auth/pages/Login'));
const SignUp = lazy(() => import('@/features/auth/pages/SignUp'));
const CollegeVerification = lazy(() => import('@/features/auth/pages/CollegeVerification'));
const SafetyCenter = lazy(() => import('@/features/static/pages/SafetyCenter'));
const HelpCenter = lazy(() => import('@/features/static/pages/HelpCenter'));
const CommunityRules = lazy(() => import('@/features/static/pages/CommunityRules'));
const AboutUs = lazy(() => import('@/features/static/pages/AboutUs'));
const Careers = lazy(() => import('@/features/static/pages/Careers'));
const Events = lazy(() => import('@/features/events/pages/Events'));
const Requirements = lazy(() => import('@/features/requirements/pages/Requirements'));


function BrandedLoader() {
  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-center p-6">
      <div className="w-12 h-12 rounded-[10px] bg-plum border-[1.5px] border-plum shadow-hard flex items-center justify-center animate-bounce">
        <Store className="w-5 h-5 text-cream" strokeWidth={1.75} />
      </div>
      <p className="font-mono text-xs uppercase tracking-widest text-plum/70 mt-4">Loading Acadkart...</p>
    </div>
  );
}

export default function AppRoutes() {
  const { pathname } = useLocation();
  useDocumentTitle(pathname);

  return (
    <Suspense fallback={<BrandedLoader />}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/listing/:id" element={<ProductDetail />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/profile/:id" element={<Profile />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/transactions" element={<TransactionHistory />} />
          <Route path="/sell" element={<PostAd />} />
          <Route path="/sell/:id" element={<PostAd />} />
          <Route path="/safety" element={<SafetyCenter />} />
          <Route path="/help" element={<HelpCenter />} />
          <Route path="/community-rules" element={<CommunityRules />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/careers" element={<Careers />} />
          <Route path="/events" element={<Events />} />
          <Route path="/requirements" element={<Requirements />} />
        </Route>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/verify" element={<CollegeVerification />} />
      </Routes>
    </Suspense>
  );
}
