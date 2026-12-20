import { createContext, useState, useCallback, useEffect } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import {
  subscribeToBuyerConversations,
  subscribeToSellerConversations,
  subscribeToMessages,
  sendMessage as sendChatMessage,
  sendOfferMessageDoc,
  respondToOfferDoc,
  markConversationRead as markChatRead,
  markConversationUnread as markChatUnread,
  hideConversation as hideChat,
  reportUser as reportChatUser,
  startConversation as startChatConversation,
} from '@/features/chat/services/chat.service';

export const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const { user } = useAuth();
  const [buyerConvs, setBuyerConvs] = useState([]);
  const [sellerConvs, setSellerConvs] = useState([]);
  const [messages, setMessages] = useState({});
  const [activeConversationId, setActiveConversationId] = useState(null);

  useEffect(() => {
    if (!user) { setBuyerConvs([]); return; }
    const unsubscribe = subscribeToBuyerConversations(user.id, setBuyerConvs);
    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (!user) { setSellerConvs([]); return; }
    const unsubscribe = subscribeToSellerConversations(user.id, setSellerConvs);
    return () => unsubscribe();
  }, [user]);

  const conversations = [...buyerConvs, ...sellerConvs]
    .filter((c) => !user || !(c.hiddenFor || []).includes(user.id))
    .map((c) => ({ ...c, unread: user ? (c.buyerId === user.id ? c.unreadBuyer || 0 : c.unreadSeller || 0) : 0 }))
    .sort((a, b) => b.lastMessageAt - a.lastMessageAt);

  useEffect(() => {
    if (!activeConversationId) return;
    const unsubscribe = subscribeToMessages(activeConversationId, (msgs) => {
      setMessages((prev) => ({ ...prev, [activeConversationId]: msgs }));
    });
    return () => unsubscribe();
  }, [activeConversationId]);

  const sendMessage = useCallback(async (conversationId, text) => {
    if (!user) return;
    const conv = conversations.find((c) => c.id === conversationId);
    if (!conv) return;
    const isBuyer = conv.buyerId === user.id;
    const recipientId = isBuyer ? conv.sellerId : conv.buyerId;
    const currentUnread = isBuyer ? conv.unreadSeller : conv.unreadBuyer;
    await sendChatMessage(conversationId, user.id, user.name, text, recipientId, conv.listingId, currentUnread, isBuyer);
  }, [user, conversations]);

  const sendOfferMessage = useCallback(async (conversationId, amount) => {
    if (!user) return;
    const conv = conversations.find((c) => c.id === conversationId);
    if (!conv) return;
    const isBuyer = conv.buyerId === user.id;
    const recipientId = isBuyer ? conv.sellerId : conv.buyerId;
    await sendOfferMessageDoc(conversationId, user.id, amount, recipientId, isBuyer);
  }, [user, conversations]);

  const respondToOffer = useCallback(async (conversationId, messageId, offerStatus) => {
    await respondToOfferDoc(conversationId, messageId, offerStatus);
  }, []);

  const markConversationRead = useCallback(async (conversationId) => {
    if (!user) return;
    const conv = conversations.find((c) => c.id === conversationId);
    if (!conv) return;
    const isBuyer = conv.buyerId === user.id;
    const unseen = (messages[conversationId] || []).filter((m) => m.senderId !== user.id && !m.seen);
    await markChatRead(conversationId, user.id, isBuyer, unseen);
  }, [user, conversations, messages]);

  const markConversationUnread = useCallback(async (conversationId) => {
    if (!user) return;
    const conv = conversations.find((c) => c.id === conversationId);
    if (!conv) return;
    await markChatUnread(conversationId, conv.buyerId === user.id);
  }, [user, conversations]);

  const hideConversation = useCallback(async (conversationId) => {
    if (!user) return;
    const conv = conversations.find((c) => c.id === conversationId);
    const existing = conv?.hiddenFor || [];
    if (existing.includes(user.id)) return;
    await hideChat(conversationId, user.id, existing);
    if (activeConversationId === conversationId) setActiveConversationId(null);
  }, [user, conversations, activeConversationId]);

  const reportUser = useCallback(async (reportedUserId, conversationId, listingId, reason) => {
    if (!user) throw new Error('Must be signed in to report');
    await reportChatUser(user.id, reportedUserId, conversationId, listingId, reason);
  }, [user]);

  const startConversation = useCallback(async (listingId, listingTitle, listingImage, listingPrice, sellerId, sellerName, sellerAvatar) => {
    if (!user) throw new Error('Must be signed in to chat');
    const existing = conversations.find((c) => c.listingId === listingId && c.buyerId === user.id);
    if (existing) return existing.id;
    return await startChatConversation({ listingId, listingTitle, listingImage, listingPrice, buyerId: user.id, buyerName: user.name, buyerAvatar: user.avatarUrl, sellerId, sellerName, sellerAvatar });
  }, [user, conversations]);

  const totalUnread = conversations.reduce((sum, c) => sum + (c.unread || 0), 0);

  return (
    <ChatContext.Provider value={{ conversations, messages, activeConversationId, setActiveConversationId, sendMessage, sendOfferMessage, respondToOffer, markConversationRead, markConversationUnread, hideConversation, reportUser, startConversation, totalUnread }}>
      {children}
    </ChatContext.Provider>
  );
}
