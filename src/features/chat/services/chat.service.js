import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  doc,
  updateDoc,
  orderBy,
  writeBatch,
  increment,
  arrayRemove,
} from 'firebase/firestore';
import { db } from '@/config/firebase';


/**
 * Subscribes to conversations where user is the buyer.
 * @param {string} userId
 * @param {function} callback
 */
export function subscribeToBuyerConversations(userId, callback) {
  const q = query(collection(db, 'conversations'), where('buyerId', '==', userId));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ ...d.data(), id: d.id })));
  });
}

/**
 * Subscribes to conversations where user is the seller.
 * @param {string} userId
 * @param {function} callback
 */
export function subscribeToSellerConversations(userId, callback) {
  const q = query(collection(db, 'conversations'), where('sellerId', '==', userId));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ ...d.data(), id: d.id })));
  });
}

/**
 * Subscribes to messages in a conversation.
 * @param {string} conversationId
 * @param {function} callback
 */
export function subscribeToMessages(conversationId, callback) {
  const q = query(
    collection(db, 'conversations', conversationId, 'messages'),
    orderBy('createdAt', 'asc')
  );
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ ...d.data(), id: d.id })));
  });
}

/**
 * Sends a message in a conversation and adds a notification.
 */
export async function sendMessage(conversationId, senderId, senderName, text, recipientId, listingId, currentUnreadCount, isBuyer) {
  const safeText = String(text || '').trim().slice(0, 2000);
  if (!safeText) {
    throw new Error('Message cannot be empty.');
  }

  await addDoc(collection(db, 'conversations', conversationId, 'messages'), {
    conversationId,
    senderId,
    text: safeText,
    createdAt: Date.now(),
    seen: false,
  });

  await updateDoc(doc(db, 'conversations', conversationId), {
    lastMessage: safeText,
    lastMessageAt: Date.now(),
    lastMessageSenderId: senderId,
    hiddenFor: arrayRemove(recipientId),
    ...(isBuyer
      ? { unreadSeller: increment(1) }
      : { unreadBuyer: increment(1) }),
  });
}

/**
 * Sends a structured offer message in a conversation.
 */
export async function sendOfferMessageDoc(conversationId, senderId, amount, recipientId, isBuyer) {
  const numAmount = Number(amount);
  const text = `Offer: ₹${numAmount.toLocaleString('en-IN')}`;
  await addDoc(collection(db, 'conversations', conversationId, 'messages'), {
    conversationId,
    senderId,
    type: 'offer',
    amount: numAmount,
    text,
    createdAt: Date.now(),
    seen: false,
  });

  await updateDoc(doc(db, 'conversations', conversationId), {
    lastMessage: text,
    lastMessageAt: Date.now(),
    lastMessageSenderId: senderId,
    hiddenFor: arrayRemove(recipientId),
    ...(isBuyer
      ? { unreadSeller: increment(1) }
      : { unreadBuyer: increment(1) }),
  });
}

/**
 * Allows the seller (receiver) to accept or decline an offer message.
 */
export async function respondToOfferDoc(conversationId, messageId, offerStatus) {
  await updateDoc(doc(db, 'conversations', conversationId, 'messages', messageId), {
    offerStatus,
  });
}

/**
 * Marks conversation read and commits unseen messages seen updates.
 */
export async function markConversationRead(conversationId, userId, isBuyer, unseenMessages) {
  await updateDoc(doc(db, 'conversations', conversationId), {
    [isBuyer ? 'unreadBuyer' : 'unreadSeller']: 0,
  });

  if (unseenMessages && unseenMessages.length > 0) {
    const batch = writeBatch(db);
    unseenMessages.forEach((m) => {
      batch.update(doc(db, 'conversations', conversationId, 'messages', m.id), { seen: true });
    });
    await batch.commit();
  }
}

/**
 * Marks conversation unread.
 */
export async function markConversationUnread(conversationId, isBuyer) {
  await updateDoc(doc(db, 'conversations', conversationId), {
    [isBuyer ? 'unreadBuyer' : 'unreadSeller']: 1,
  });
}

/**
 * Adds userId to hiddenFor array on a conversation doc.
 */
export async function hideConversation(conversationId, userId, hiddenForArray) {
  await updateDoc(doc(db, 'conversations', conversationId), {
    hiddenFor: [...hiddenForArray, userId],
  });
}

/**
 * Submits a report for a user.
 */
export async function reportUser(reporterId, reportedUserId, conversationId, listingId, reason) {
  await addDoc(collection(db, 'reports'), {
    reporterId,
    reportedUserId,
    conversationId,
    listingId,
    reason,
    createdAt: Date.now(),
    status: 'open',
  });
}

/**
 * Creates a conversation doc.
 */
export async function startConversation({
  listingId,
  listingTitle,
  listingImage,
  listingPrice,
  buyerId,
  buyerName,
  buyerAvatar,
  sellerId,
  sellerName,
  sellerAvatar,
}) {
  const docRef = await addDoc(collection(db, 'conversations'), {
    listingId,
    listingTitle,
    listingImage,
    listingPrice,
    listingStatus: 'active',
    buyerId,
    buyerName,
    buyerAvatar,
    sellerId,
    sellerName,
    sellerAvatar,
    lastMessage: '',
    lastMessageAt: Date.now(),
    lastMessageSenderId: buyerId,
    unreadBuyer: 0,
    unreadSeller: 0,
  });
  return docRef.id;
}
