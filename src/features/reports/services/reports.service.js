import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '@/config/firebase';


/**
 * Checks if a user has already reported a given listing.
 * @param {string} listingId
 * @param {string} reporterId
 */
export async function checkAlreadyReported(listingId, reporterId) {
  const q = query(
    collection(db, 'reports'),
    where('listingId', '==', listingId),
    where('reporterId', '==', reporterId),
    limit(1)
  );
  const snap = await getDocs(q);
  return !snap.empty;
}

/**
 * Submits a new listing report.
 * @param {object} payload
 */
export async function createReport(payload) {
  await addDoc(collection(db, 'reports'), {
    ...payload,
    details: payload.details?.trim() || '',
    status: 'pending',
    createdAt: serverTimestamp(),
  });
}
