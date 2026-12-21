import { useState, useEffect, useRef } from 'react';
import { haversineKm } from '@/utils/geo';
import { useListings } from '@/features/listings/hooks/useListings';
import { useWishlist } from '@/features/listings/hooks/useWishlist';
import { useChat } from '@/features/chat/hooks/useChat';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useToast } from '@/hooks/useToast';
import { recordRecentlyViewed } from '@/utils/recentlyViewed';


/**
 * Custom hook to manage active image gallery state, chat navigation, and edit/delete/sold statuses.
 */
export default function useProductDetail({ id, listing, navigate }) {
  const { incrementViews, markSold, markActive, deleteListing } = useListings();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { startConversation, sendOfferMessage, setActiveConversationId } = useChat();
  const { user } = useAuth();
  const { location } = useGeolocation();
  const { showToast } = useToast();

  const [activeImage, setActiveImage] = useState(0);
  const [starting, setStarting] = useState(false);
  const [markingSold, setMarkingSold] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [sendingOffer, setSendingOffer] = useState(false);
  const viewedRef = useRef({});

  useEffect(() => {
    if (listing?.id) {
      recordRecentlyViewed(user?.id, listing.id);
    }
    if (listing?.id && user && user.id !== listing.sellerId && !viewedRef.current[listing.id]) {
      viewedRef.current[listing.id] = true;
      incrementViews(listing.id).catch(() => {});
    }
  }, [listing?.id, user]);

  const handleChat = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setStarting(true);
    try {
      const convId = await startConversation(
        listing.id,
        listing.title,
        listing.images?.[0] || '',
        listing.price,
        listing.sellerId,
        listing.sellerName,
        listing.sellerAvatar,
        listing.sellerVerified
      );
      setActiveConversationId(convId);
      navigate('/chat');
    } finally {
      setStarting(false);
    }
  };

  const handleMakeOffer = async (amount) => {
    if (!user) {
      navigate('/login');
      return;
    }
    setSendingOffer(true);
    try {
      const convId = await startConversation(
        listing.id,
        listing.title,
        listing.images?.[0] || '',
        listing.price,
        listing.sellerId,
        listing.sellerName,
        listing.sellerAvatar,
        listing.sellerVerified
      );
      await sendOfferMessage(convId, amount);
      setShowOfferModal(false);
      setActiveConversationId(convId);
      showToast('Offer sent in chat!', 'success');
      navigate('/chat');
    } catch {
      showToast("Couldn't send offer — please try again.", 'error');
    } finally {
      setSendingOffer(false);
    }
  };

  const handleMarkSold = async () => {
    setMarkingSold(true);
    try {
      await markSold(listing.id);
      showToast('Listing marked as sold', 'success');
    } finally {
      setMarkingSold(false);
    }
  };

  const handleMarkActive = async () => {
    setMarkingSold(true);
    try {
      await markActive(listing.id);
      showToast('Listing relisted as available', 'success');
    } finally {
      setMarkingSold(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteListing(listing.id);
      showToast('Listing deleted', 'success');
      navigate('/profile');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to delete listing. Please try again.';
      showToast(msg, 'error');
      setDeleting(false);
    }
  };

  const seller = listing ? {
    id: listing.sellerId,
    name: listing.sellerName,
    avatarUrl: listing.sellerAvatar,
    verified: Boolean(listing.sellerVerified),
    college: listing.sellerCollege || '',
    rating: typeof listing.sellerRating === 'number' ? listing.sellerRating : null,
    ratingCount: typeof listing.sellerRatingCount === 'number' ? listing.sellerRatingCount : 0,
  } : null;

  const distance = listing ? haversineKm(location, listing.location) : 0;
  const wished = listing ? isInWishlist(listing.id) : false;
  const isSold = listing ? listing.status === 'sold' : false;
  const isOwner = listing && !!user ? user.id === listing.sellerId : false;
  const images = listing && listing.images && listing.images.length > 0
    ? listing.images
    : ['https://images.unsplash.com/photo-1584824486509-112e4181ff6b?auto=compress&cs=tinysrgb&w=600'];

  return {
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
  };
}
