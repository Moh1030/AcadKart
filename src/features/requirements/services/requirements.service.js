import {
  collection,
  query,
  onSnapshot,
  addDoc,
  doc,
  setDoc,
} from 'firebase/firestore';
import { db } from '@/config/firebase';


/**
 * Subscribes to all student study material requirements from Firestore.
 * @param {function} callback
 */
export function subscribeToRequirements(callback) {
  const q = query(collection(db, 'requirements'));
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
 * Creates a connection request notification in Firestore.
 */
export async function sendConnectNotification(postedBy, reqTitle, userName, reqId, fromUserId) {
  try {
    await setDoc(doc(db, 'notifications', `connect_${reqId}_${fromUserId}`), {
      userId: postedBy,
      fromUserId,
      type: 'connect',
      title: 'Connection Request',
      body: `${userName} wants to connect regarding your requirement: ${reqTitle}`.slice(0, 200),
      read: false,
      createdAt: Date.now(),
    });
  } catch (e) {
    // Duplicate connect attempt may be rejected by rules
    console.warn('Connect notification failed (may be duplicate):', e);
  }
}

/**
 * Creates a new requirement posting in Firestore.
 * @param {object} reqData
 */
export async function addRequirement(reqData) {
  await addDoc(collection(db, 'requirements'), reqData);
}
