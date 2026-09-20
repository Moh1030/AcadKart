import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/config/firebase';

/**
 * Subscribes to all transactions for a specific user from Firestore.
 * @param {string} userId
 * @param {function} callback
 * @param {function} onError
 */
export function subscribeToTransactions(userId, callback, onError) {
  const q = query(collection(db, 'transactions'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({
        ...d.data(),
        id: d.id,
      }));
      list.sort((a, b) => b.date - a.date);
      callback(list);
    },
    onError
  );
}
