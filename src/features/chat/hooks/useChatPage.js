import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useChat } from '@/features/chat/hooks/useChat';
import { useToast } from '@/hooks/useToast';
import { fetchUserDoc } from '@/features/auth/services/auth.service';


/**
 * Custom hook to manage local states and actions for the Chat page.
 */
export default function useChatPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { showToast } = useToast();
  const {
    conversations,
    messages,
    activeConversationId,
    setActiveConversationId,
    sendMessage,
    sendOfferMessage,
    respondToOffer,
    markConversationRead,
    markConversationUnread,
    hideConversation,
    reportUser,
  } = useChat();

  const [input, setInput] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [offerOpen, setOfferOpen] = useState(false);
  const [offerSubmitting, setOfferSubmitting] = useState(false);
  const [otherVerified, setOtherVerified] = useState({});
  const messagesEndRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login?redirectTo=%2Fchat');
    }
  }, [user, loading, navigate]);

  const activeConv = conversations.find((c) => c.id === activeConversationId);
  const activeMessages = activeConversationId ? messages[activeConversationId] || [] : [];

  const getOtherParty = (conv) => {
    if (!conv || !user) return null;
    const isBuyer = conv.buyerId === user.id;
    return {
      id: isBuyer ? conv.sellerId : conv.buyerId,
      name: isBuyer ? conv.sellerName : conv.buyerName,
      avatar: isBuyer ? conv.sellerAvatar : conv.buyerAvatar,
    };
  };

  const otherParty = getOtherParty(activeConv);

  useEffect(() => {
    if (!otherParty || otherVerified[otherParty.id] !== undefined) return;
    let cancelled = false;
    fetchUserDoc(otherParty.id)
      .then((data) => {
        if (cancelled) return;
        if (data) {
          setOtherVerified((prev) => ({ ...prev, [otherParty.id]: !!data.verified }));
        }
      })
      .catch(() => { });
    return () => {
      cancelled = true;
    };
  }, [otherParty, otherVerified]);

  useEffect(() => {
    const endEl = messagesEndRef.current;
    const container = endEl?.parentElement;
    if (container && activeMessages.length > 0) {
      container.scrollTop = container.scrollHeight;
    }
  }, [activeMessages]);

  useEffect(() => {
    if (activeConversationId) {
      markConversationRead(activeConversationId);
    }
  }, [activeConversationId, markConversationRead]);

  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [menuOpen]);

  const handleSendOffer = async (amount) => {
    if (!activeConversationId) return;
    setOfferSubmitting(true);
    try {
      await sendOfferMessage(activeConversationId, amount);
      showToast('Offer sent!', 'success');
      setOfferOpen(false);
    } catch {
      showToast("Couldn't send offer — please try again.", 'error');
    } finally {
      setOfferSubmitting(false);
    }
  };

  const handleRespondOffer = async (messageId, status) => {
    if (!activeConversationId) return;
    try {
      await respondToOffer(activeConversationId, messageId, status);
      showToast(status === 'accepted' ? 'Offer accepted!' : 'Offer declined', 'success');
    } catch {
      showToast("Couldn't update offer status.", 'error');
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim() || !activeConversationId) return;
    sendMessage(activeConversationId, input.trim());
    setInput('');
  };

  const handleMarkUnread = async () => {
    if (!activeConversationId) return;
    await markConversationUnread(activeConversationId);
    setMenuOpen(false);
    setActiveConversationId(null);
    showToast('Marked as unread', 'success');
  };

  const handleDeleteChat = async () => {
    if (!activeConversationId) return;
    await hideConversation(activeConversationId);
    setMenuOpen(false);
    showToast('Conversation deleted', 'success');
  };

  const handleReportSubmit = async () => {
    if (!activeConv || !otherParty || !reportReason.trim()) return;
    setReportSubmitting(true);
    try {
      await reportUser(otherParty.id, activeConv.id, activeConv.listingId, reportReason.trim());
      showToast('Report submitted. Our team will review it.', 'success');
      setReportOpen(false);
      setReportReason('');
    } catch {
      showToast('Failed to submit report. Please try again.', 'error');
    } finally {
      setReportSubmitting(false);
    }
  };

  return {
    user,
    loading,
    conversations,
    activeConversationId,
    setActiveConversationId,
    activeConv,
    activeMessages,
    otherParty,
    otherVerified,
    input,
    setInput,
    menuOpen,
    setMenuOpen,
    reportOpen,
    setReportOpen,
    reportReason,
    setReportReason,
    reportSubmitting,
    offerOpen,
    setOfferOpen,
    offerSubmitting,
    messagesEndRef,
    menuRef,
    handleSend,
    handleSendOffer,
    handleRespondOffer,
    handleMarkUnread,
    handleDeleteChat,
    handleReportSubmit,
  };
}
