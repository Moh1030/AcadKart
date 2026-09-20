import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  writeBatch,
  updateDoc,
} from 'firebase/firestore';
import { db } from '@/config/firebase';


/**
 * Subscribes to notifications for a specific user.
 * @param {string} userId
 * @param {function} callback
 */
export function subscribeToNotifications(userId, callback) {
  const q = query(
    collection(db, 'notifications'),
    where('userId', '==', userId)
  );
  return onSnapshot(q, (snap) => {
    const list = snap.docs.map((d) => ({
      ...d.data(),
      id: d.id,
    }));
    list.sort((a, b) => b.createdAt - a.createdAt);
    callback(list);
  });
}

/**
 * Marks multiple notifications as read in a single batch.
 * @param {object[]} notifications
 */
export async function markNotificationsRead(notifications) {
  if (!notifications || notifications.length === 0) return;
  const batch = writeBatch(db);
  notifications.forEach((n) => {
    batch.update(doc(db, 'notifications', n.id), { read: true });
  });
  await batch.commit();
}

/**
 * Marks a single notification as read.
 * @param {string} id
 */
export async function markSingleNotificationRead(id) {
  await updateDoc(doc(db, 'notifications', id), { read: true });
}
