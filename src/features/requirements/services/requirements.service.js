import {
  collection,
  query,
  onSnapshot,
  addDoc,
  doc,
  getDoc,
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
export async function sendConnectNotification(postedBy, reqTitle, userName) {
  await addDoc(collection(db, 'notifications'), {
    userId: postedBy,
    title: 'Connection Request',
    body: `${userName} wants to connect regarding your requirement: ${reqTitle}`,
    read: false,
    createdAt: Date.now(),
    type: 'connect',
  });
}

/**
 * Creates a new requirement posting in Firestore.
 * @param {object} reqData
 */
export async function addRequirement(reqData) {
  await addDoc(collection(db, 'requirements'), reqData);
}

/**
 * Fetches the user email of a requirement poster.
 * @param {string} userId
 */
export async function fetchUserEmail(userId) {
  const userSnap = await getDoc(doc(db, 'users', userId));
  return userSnap.exists() ? userSnap.data().email : null;
}
