import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import BrandedLoader from '@/components/ui/BrandedLoader';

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


function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        target.scrollIntoView({ behavior: 'auto' });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}

export default function AppRoutes() {
  const { pathname } = useLocation();
  useDocumentTitle(pathname);

  return (
    <Suspense fallback={<BrandedLoader fullScreen />}>
      <ScrollToTop />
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
