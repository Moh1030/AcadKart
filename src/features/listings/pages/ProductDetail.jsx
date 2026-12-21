import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Flag, AlertCircle } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { useListings } from '@/features/listings/hooks/useListings';
import { fetchListingById, fetchListingsBySeller } from '@/features/listings/services/listings.service';
import { REPORT_REASONS } from '@/features/reports/constants/reportReasons';
import { BRAND } from '@/config/brand';
import { formatListingPrice } from '@/utils/format';
import { useToast } from '@/hooks/useToast';
import PremiumButton from '@/components/ui/PremiumButton';

import ProductDetailSkeleton from '@/features/listings/components/ProductDetail/ProductDetailSkeleton';
import ImageGallery from '@/features/listings/components/ProductDetail/ImageGallery';
import ProductInfo from '@/features/listings/components/ProductDetail/ProductInfo';
import SellerInfoCard from '@/features/listings/components/ProductDetail/SellerInfoCard';
import OwnerActionsPanel from '@/features/listings/components/ProductDetail/OwnerActionsPanel';
import BuyerActionsPanel from '@/features/listings/components/ProductDetail/BuyerActionsPanel';
import MobileStickyBar from '@/features/listings/components/ProductDetail/MobileStickyBar';
import SimilarItems from '@/features/listings/components/ProductDetail/SimilarItems';
import DeleteConfirmModal from '@/features/listings/components/ProductDetail/DeleteConfirmModal';
import ReportListingModal from '@/features/reports/components/ReportListingModal';
import MakeOfferModal from '@/features/chat/components/MakeOfferModal';
import DetailNavigation from '@/features/listings/components/ProductDetail/DetailNavigation';
import useProductDetail from '@/features/listings/hooks/useProductDetail';
import useReportListing from '@/features/listings/hooks/useReportListing';

function isActiveListing(l) {
  return !l?.status || l.status === 'active';
}

function EmptyFrameSvg() {
  return (
    <svg
      width="96"
      height="112"
      viewBox="0 0 96 112"
      fill="none"
      aria-hidden="true"
      className="mx-auto text-plum"
    >
      <rect x="6" y="6" width="84" height="100" rx="10" stroke="currentColor" strokeWidth="1.5" />
      <rect x="18" y="18" width="60" height="76" rx="4" stroke="currentColor" strokeWidth="1.25" strokeOpacity="0.45" />
      <path d="M34 64L45 50L56 62L62 56L70 68" stroke="currentColor" strokeWidth="1.25" strokeOpacity="0.45" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="38" cy="40" r="4" stroke="currentColor" strokeWidth="1.25" strokeOpacity="0.45" />
    </svg>
  );
}

/**
 * Orchestrator page for listing details (/listing/:id) — "Museum Placard".
 */
export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const { showToast } = useToast();
  const { getListing, listings, loading } = useListings();

  const contextListing = getListing(id || '');
  const [fetchedListing, setFetchedListing] = useState(null);
  const [fetchState, setFetchState] = useState('idle'); // idle | loading | found | not_found | error
  const [retryCount, setRetryCount] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [sellerListings, setSellerListings] = useState([]);

  const listing = contextListing || (fetchedListing?.id === id ? fetchedListing : null);

  // Fetch directly when not in context so we can distinguish not_found vs error
  useEffect(() => {
    if (!id) {
      setFetchState('not_found');
      return undefined;
    }
    if (contextListing) {
      setFetchState('found');
      return undefined;
    }
    if (loading) return undefined;

    let cancelled = false;
    setFetchState('loading');
    fetchListingById(id)
      .then((res) => {
        if (cancelled) return;
        if (res) {
          setFetchedListing(res);
          setFetchState('found');
        } else {
          setFetchedListing(null);
          setFetchState('not_found');
        }
      })
      .catch(() => {
        if (cancelled) return;
        setFetchedListing(null);
        setFetchState('error');
      });

    return () => {
      cancelled = true;
    };
  }, [id, contextListing, loading, retryCount]);

  // Reset seller row and lightbox when switching listing id
  useEffect(() => {
    setSellerListings([]);
    setLightboxOpen(false);
  }, [id]);

  // Fetch "More from this seller" (up to 6 active, excluding current)
  useEffect(() => {
    if (!listing?.sellerId) return undefined;
    let cancelled = false;
    fetchListingsBySeller(listing.sellerId)
      .then((rows) => {
        if (cancelled) return;
        const active = rows
          .filter((l) => l.id !== listing.id && isActiveListing(l))
          .slice(0, 6);
        setSellerListings(active);
      })
      .catch(() => {
        if (!cancelled) setSellerListings([]);
      });
    return () => {
      cancelled = true;
    };
  }, [listing?.sellerId, listing?.id]);

  // Dynamic document title and meta description
  useEffect(() => {
    if (!listing) return undefined;
    const prevTitle = document.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    const prevDesc = metaDesc?.getAttribute('content') || '';

    document.title = `${listing.title} · ${formatListingPrice(listing)} · ${BRAND.name}`;
    const snippet = typeof listing.description === 'string'
      ? listing.description.replace(/\s+/g, ' ').trim().slice(0, 150)
      : '';
    if (metaDesc && snippet) {
      metaDesc.setAttribute('content', snippet);
    }

    return () => {
      document.title = prevTitle;
      if (metaDesc) metaDesc.setAttribute('content', prevDesc);
    };
  }, [listing]);

  const {
    activeImage,
    setActiveImage,
    starting,
    markingSold,
    deleting,
    showDeleteModal,
    setShowDeleteModal,
    showOfferModal,
    setShowOfferModal,
    sendingOffer,
    handleChat,
    handleMakeOffer,
    handleMarkSold,
    handleMarkActive,
    handleDelete,
    seller,
    distance,
    wished,
    isSold,
    isOwner,
    images,
    toggleWishlist,
    user,
  } = useProductDetail({
    id,
    listing,
    navigate,
  });

  const {
    showReportModal,
    setShowReportModal,
    reportReason,
    setReportReason,
    reportDetails,
    setReportDetails,
    alreadyReported,
    checkingReportStatus,
    submittingReport,
    handleOpenReportModal,
    handleSubmitReport,
  } = useReportListing({
    listing,
    user,
    navigate,
  });

  const similarItems = useMemo(() => {
    if (!listing || !Array.isArray(listings)) return [];
    const sellerIds = new Set(sellerListings.map((l) => l.id));
    const candidates = listings.filter(
      (l) => l.id !== listing.id && isActiveListing(l) && !sellerIds.has(l.id)
    );
    const sameCategory = candidates.filter((l) => l.category === listing.category);
    if (sameCategory.length > 0) return sameCategory.slice(0, 6);
    return candidates
      .filter((l) => (l.listingType || 'sale') === (listing.listingType || 'sale'))
      .slice(0, 6);
  }, [listing, listings, sellerListings]);

  const handleOpenOffer = () => {
    if (!user) {
      navigate(`/login?redirectTo=/listing/${listing?.id || id || ''}`);
      return;
    }
    if (user.verified !== true) {
      showToast('Verify your college ID to chat', 'info');
      navigate('/verify');
      return;
    }
    setShowOfferModal(true);
  };

  if (!listing && (loading || fetchState === 'idle' || fetchState === 'loading')) {
    return <ProductDetailSkeleton />;
  }

  if (!listing && fetchState === 'error') {
    return (
      <div className="page-container py-20 text-center space-y-5">
        <span className="w-12 h-12 rounded-full bg-plum text-cream flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" strokeWidth={1.75} />
        </span>
        <div className="space-y-1.5">
          <h1 className="font-sans text-2xl font-semibold text-plum tracking-[-0.02em]">
            Couldn&apos;t load this listing
          </h1>
          <p className="font-sans text-sm text-plum/70 max-w-sm mx-auto">
            Check your connection and try again.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <PremiumButton onClick={() => setRetryCount((c) => c + 1)}>
            Try again
          </PremiumButton>
          <PremiumButton to="/" variant="secondary" showArrow={false}>
            Back to home
          </PremiumButton>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="page-container py-20 text-center space-y-5">
        <EmptyFrameSvg />
        <div className="space-y-1.5">
          <h1 className="font-sans text-2xl font-semibold text-plum tracking-[-0.02em]">
            This listing isn&apos;t available
          </h1>
          <p className="font-sans text-sm text-plum/70 max-w-sm mx-auto">
            It may have been removed by the seller or the link is no longer active.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <PremiumButton to="/">
            Back to home
          </PremiumButton>
          <PremiumButton to="/search" variant="secondary" showArrow={false}>
            Search listings
          </PremiumButton>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reducedMotion ? { duration: 0 } : { duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="page-container pt-[clamp(1rem,3vw,3rem)] pb-24 lg:pb-[clamp(2rem,4vw,3.5rem)]"
    >
      <DetailNavigation listing={listing} onBack={() => navigate(-1)} />

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-8 lg:gap-x-[clamp(2rem,5vw,6rem)] items-start">
        {/* Left: sticky framed-print gallery */}
        <div className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] min-w-0">
          <ImageGallery
            images={images}
            activeImage={activeImage}
            setActiveImage={setActiveImage}
            isSold={isSold}
            listing={listing}
            onLightboxChange={setLightboxOpen}
          />
        </div>

        {/* Right: scrolling Museum Placard */}
        <div className="min-w-0">
          <ProductInfo
            listing={listing}
            wished={wished}
            toggleWishlist={toggleWishlist}
            distance={distance}
          />

          <SellerInfoCard seller={seller} />

          {isOwner ? (
            <OwnerActionsPanel
              listing={listing}
              isSold={isSold}
              markingSold={markingSold}
              onEdit={() => navigate(`/sell/${listing.id}`)}
              onMarkActive={handleMarkActive}
              onMarkSold={handleMarkSold}
              onDeleteClick={() => setShowDeleteModal(true)}
            />
          ) : (
            <>
              {/* Desktop buyer actions */}
              <div className="hidden lg:block">
                <BuyerActionsPanel
                  listing={listing}
                  isSold={isSold}
                  starting={starting}
                  onChatClick={handleChat}
                  onOfferClick={handleOpenOffer}
                />
              </div>

              {/* Mobile complementary offer/sold state (Chat + Heart live in MobileStickyBar) */}
              <div className="lg:hidden py-4 border-b border-plum/15 text-left">
                {isSold ? (
                  <div className="space-y-3">
                    <p className="font-sans text-[15px] font-medium text-plum">
                      {listing.listingType === 'rent'
                        ? 'This item is currently rented out'
                        : 'This item has been sold'}
                    </p>
                    <PremiumButton
                      size="sm"
                      variant="secondary"
                      to={`/search?category=${encodeURIComponent(listing.category || '')}`}
                    >
                      Browse similar items
                    </PremiumButton>
                  </div>
                ) : (
                  <PremiumButton
                    variant="secondary"
                    showArrow={false}
                    onClick={handleOpenOffer}
                    disabled={starting}
                    className="w-full"
                  >
                    Make an offer
                  </PremiumButton>
                )}
              </div>
            </>
          )}

          {!isOwner && (
            <div className="pt-4">
              <button
                type="button"
                onClick={handleOpenReportModal}
                disabled={checkingReportStatus || alreadyReported}
                className="inline-flex items-center gap-1.5 font-mono text-xs text-plum/60 hover:text-plum transition-colors disabled:opacity-50 cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" strokeWidth={1.75} />
                {alreadyReported
                  ? 'Reported — under review'
                  : checkingReportStatus
                    ? 'Checking...'
                    : 'Report this listing'}
              </button>
            </div>
          )}
        </div>
      </div>

      <SimilarItems title="More from this seller" items={sellerListings} />
      <SimilarItems title="Similar items" items={similarItems} />

      <MobileStickyBar
        listing={listing}
        isSold={isSold}
        isOwner={isOwner}
        wished={wished}
        starting={starting}
        markingSold={markingSold}
        hidden={lightboxOpen}
        onChatClick={handleChat}
        onWishlistClick={() => toggleWishlist(listing.id)}
        onEditClick={() => navigate(`/sell/${listing.id}`)}
        onToggleSold={isSold ? handleMarkActive : handleMarkSold}
      />

      <DeleteConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        deleting={deleting}
        title={listing.title}
      />

      <MakeOfferModal
        isOpen={showOfferModal}
        onClose={() => setShowOfferModal(false)}
        listingTitle={listing.title}
        listingPrice={listing.price}
        onSubmit={handleMakeOffer}
        submitting={sendingOffer}
      />

      <ReportListingModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        reasons={REPORT_REASONS}
        reportReason={reportReason}
        setReportReason={setReportReason}
        reportDetails={reportDetails}
        setReportDetails={setReportDetails}
        submittingReport={submittingReport}
        onSubmit={handleSubmitReport}
        title={listing.title}
      />
    </motion.div>
  );
}
