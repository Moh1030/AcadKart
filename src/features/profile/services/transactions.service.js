import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/config/firebase';

/**
 * Subscribes to transactions where the signed-in user is either buyer or seller.
 * Matches Firestore rules:
 *   allow read: if isSignedIn() && (resource.data.buyerId == uid || resource.data.sellerId == uid);
 * (The previous `where('userId', '==', userId)` query was always rejected by rules.)
 * @param {string} userId
 * @param {function} callback
 * @param {function} onError
 */
export function subscribeToTransactions(userId, callback, onError) {
  if (!userId) {
    callback([]);
    return () => {};
  }

  let buyerList = [];
  let sellerList = [];

  const emitMerged = () => {
    const byId = new Map();
    for (const item of buyerList) {
      byId.set(item.id, { ...item, role: item.role || 'buyer' });
    }
    for (const item of sellerList) {
      byId.set(item.id, { ...item, role: item.role || 'seller' });
    }
    const merged = Array.from(byId.values());
    merged.sort((a, b) => (b.date || 0) - (a.date || 0));
    callback(merged);
  };

  const buyerQ = query(collection(db, 'transactions'), where('buyerId', '==', userId));
  const sellerQ = query(collection(db, 'transactions'), where('sellerId', '==', userId));

  const unsubBuyer = onSnapshot(
    buyerQ,
    (snap) => {
      buyerList = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
      emitMerged();
    },
    onError
  );

  const unsubSeller = onSnapshot(
    sellerQ,
    (snap) => {
      sellerList = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
      emitMerged();
    },
    onError
  );

  return () => {
    unsubBuyer();
    unsubSeller();
  };
}
