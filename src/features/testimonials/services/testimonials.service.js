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
 * Copies ONLY safe public profile fields matching Firestore anti-impersonation rules.
 */
export async function submitTestimonial(user, { rating, text, role }) {
  const payload = {
    userId: user.id,
    name: user.name || 'Student',
    avatarUrl: user.avatarUrl || '',
    college: user.college || '',
    verified: Boolean(user.verified),
    rating: Number(rating),
    text: String(text || '').trim(),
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
  const patch = {
    rating: Number(rating),
    text: String(text || '').trim(),
    role,
    status: 'pending',
  };
  await updateDoc(doc(db, COLLECTION, uid), patch);
  return patch;
}

export async function deleteMyTestimonial(uid) {
  await deleteDoc(doc(db, COLLECTION, uid));
}
