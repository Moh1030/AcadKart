import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Flag } from 'lucide-react';
import { useListings } from '@/features/listings/hooks/useListings';
import { REPORT_REASONS } from '@/features/reports/constants/reportReasons';
import { motion } from 'framer-motion';

import ProductDetailSkeleton from '@/features/listings/components/ProductDetail/ProductDetailSkeleton';
import ImageGallery from '@/features/listings/components/ProductDetail/ImageGallery';
import ProductInfo from '@/features/listings/components/ProductDetail/ProductInfo';
import SellerInfoCard from '@/features/listings/components/ProductDetail/SellerInfoCard';
import OwnerActionsPanel from '@/features/listings/components/ProductDetail/OwnerActionsPanel';
import BuyerActionsPanel from '@/features/listings/components/ProductDetail/BuyerActionsPanel';
import SimilarItems from '@/features/listings/components/ProductDetail/SimilarItems';
import DeleteConfirmModal from '@/features/listings/components/ProductDetail/DeleteConfirmModal';
import ReportListingModal from '@/features/reports/components/ReportListingModal';
import MakeOfferModal from '@/features/chat/components/MakeOfferModal';
import DetailNavigation from '@/features/listings/components/ProductDetail/DetailNavigation';
import useProductDetail from '@/features/listings/hooks/useProductDetail';
import useReportListing from '@/features/listings/hooks/useReportListing';


/**
 * Orchestrator page for listing details. Renders composed layout sub-components.
 */
export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getListing, ensureListing, listings, loading } = useListings();
  const [ensured, setEnsured] = useState(false);

  const listing = getListing(id || '');

  // If listing not in context (outside the 60 newest), fetch individually
  useEffect(() => {
    if (!listing && !loading && id) {
      ensureListing(id).then(() => setEnsured(true));
    }
  }, [listing, loading, id, ensureListing]);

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

  if ((loading || (!listing && !ensured)) && !listing) return <ProductDetailSkeleton />;
  if (!listing) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-20 text-center">
        <h1 className="text-3xl font-bold text-plum mb-4">Listing not found</h1>
        <button onClick={() => navigate('/')} className="btn-secondary">Back to Home</button>
      </div>
    );
  }

  const similar = listings ? listings.filter((l) => l.id !== listing.id && l.category === listing.category && l.status === 'active').slice(0, 4) : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-7xl mx-auto px-6 py-8"
    >
      <DetailNavigation listing={listing} onBack={() => navigate(-1)} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mt-4">
        <ImageGallery images={images} activeImage={activeImage} setActiveImage={setActiveImage} isSold={isSold} listing={listing} />

        <div className="text-left space-y-6">
          <ProductInfo listing={listing} wished={wished} toggleWishlist={toggleWishlist} distance={distance} />
          <SellerInfoCard seller={seller} distance={distance} />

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
            <BuyerActionsPanel
              listing={listing}
              isSold={isSold}
              wished={wished}
              starting={starting}
              onChatClick={handleChat}
              onOfferClick={() => {
                if (!user) {
                  navigate('/login');
                  return;
                }
                setShowOfferModal(true);
              }}
              onWishlistClick={() => toggleWishlist(listing.id)}
            />
          )}

          {!isOwner && (
            <button
              type="button"
              onClick={handleOpenReportModal}
              disabled={checkingReportStatus || alreadyReported}
              className="flex items-center gap-1.5 font-mono text-xs text-plum/60 hover:text-plum transition-colors pt-2 disabled:opacity-50 cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5" strokeWidth={1.75} />
              {alreadyReported ? 'Reported — under review' : checkingReportStatus ? 'Checking...' : 'Report this listing'}
            </button>
          )}
        </div>
      </div>

      <SimilarItems similar={similar} />

      <DeleteConfirmModal isOpen={showDeleteModal} onClose={() => setShowDeleteModal(false)} onConfirm={handleDelete} deleting={deleting} title={listing.title} />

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
