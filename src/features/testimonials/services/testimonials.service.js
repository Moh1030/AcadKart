import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit as firestoreLimit,
  getCountFromServer,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { fetchUserDoc } from '@/features/auth/services/auth.service';

const COLLECTION = 'testimonials';

export async function fetchApprovedTestimonials(max = 12) {
  const q = query(
    collection(db, COLLECTION),
    where('status', '==', 'approved'),
    orderBy('createdAt', 'desc'),
    firestoreLimit(max)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function fetchApprovedCount() {
  const q = query(collection(db, COLLECTION), where('status', '==', 'approved'));
  const snap = await getCountFromServer(q);
  return snap.data().count || 0;
}

export async function fetchMyTestimonial(uid) {
  if (!uid) return null;
  const snap = await getDoc(doc(db, COLLECTION, uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

/**
 * Creates the user's single testimonial doc (id = uid).
 * Reads the live public users/{uid} doc so display fields strictly match
 * Firestore anti-impersonation checks (myUser().name, college, avatarUrl, verified).
 */
export async function submitTestimonial(user, { rating, text, role }) {
  const publicDoc = (await fetchUserDoc(user.id)) || user;
  const trimmedText = String(text || '').trim();
  const intRating = Math.round(Number(rating));
  if (trimmedText.length < 20 || trimmedText.length > 280) {
    throw new Error('Review must be between 20 and 280 characters.');
  }
  if (!Number.isInteger(intRating) || intRating < 1 || intRating > 5) {
    throw new Error('Rating must be between 1 and 5.');
  }

  const payload = {
    userId: user.id,
    name: publicDoc.name,
    avatarUrl: publicDoc.avatarUrl ?? '',
    college: publicDoc.college ?? '',
    verified: Boolean(publicDoc.verified ?? false),
    rating: intRating,
    text: trimmedText,
    role,
    status: 'pending',
    createdAt: serverTimestamp(),
  };
  await setDoc(doc(db, COLLECTION, user.id), payload);
  return payload;
}

/**
 * Owner updates ONLY rating, text, role — always resets status to 'pending'.
 */
export async function updateMyTestimonial(uid, { rating, text, role }) {
  const trimmedText = String(text || '').trim();
  const intRating = Math.round(Number(rating));
  if (trimmedText.length < 20 || trimmedText.length > 280) {
    throw new Error('Review must be between 20 and 280 characters.');
  }
  if (!Number.isInteger(intRating) || intRating < 1 || intRating > 5) {
    throw new Error('Rating must be between 1 and 5.');
  }
  const patch = {
    rating: intRating,
    text: trimmedText,
    role,
    status: 'pending',
  };
  await updateDoc(doc(db, COLLECTION, uid), patch);
  return patch;
}

export async function deleteMyTestimonial(uid) {
  await deleteDoc(doc(db, COLLECTION, uid));
}
