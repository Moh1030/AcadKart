import {
  collection,
  onSnapshot,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  increment,
  query,
} from 'firebase/firestore';
import { db } from '@/config/firebase';


/**
 * Subscribes to all listings from Firestore.
 * @param {function} callback
 * @param {function} onError
 */
export function subscribeToListings(callback, onError) {
  const q = query(collection(db, 'listings'));
  return onSnapshot(
    q,
    (snapshot) => {
      const data = snapshot.docs.map((d) => ({ ...d.data(), id: d.id }));
      data.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      callback(data);
    },
    onError
  );
}

/**
 * Adds a new listing to Firestore.
 * @param {object} listing
 */
export async function addListingDoc(listing) {
  const docRef = await addDoc(collection(db, 'listings'), {
    ...listing,
    createdAt: Date.now(),
    views: 0,
  });
  return docRef.id;
}

/**
 * Marks a listing status as sold in Firestore.
 * @param {string} id
 */
export async function markListingSold(id) {
  await updateDoc(doc(db, 'listings', id), { status: 'sold' });
}

/**
 * Marks a listing status as active in Firestore.
 * @param {string} id
 */
export async function markListingActive(id) {
  await updateDoc(doc(db, 'listings', id), { status: 'active' });
}

/**
 * Deletes a listing document from Firestore.
 * @param {string} id
 */
export async function deleteListingDoc(id) {
  await deleteDoc(doc(db, 'listings', id));
}

/**
 * Increments the views counter of a listing document.
 * @param {string} id
 */
export async function incrementListingViews(id) {
  await updateDoc(doc(db, 'listings', id), { views: increment(1) });
}

/**
 * Updates a listing document fields.
 * @param {string} id
 * @param {object} updates
 */
export async function updateListingDoc(id, updates) {
  await updateDoc(doc(db, 'listings', id), updates);
}
