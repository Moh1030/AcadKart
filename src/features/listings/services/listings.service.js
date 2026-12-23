import {
  collection,
  onSnapshot,
  addDoc,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  increment,
  query,
  orderBy,
  limit,
  where,
} from 'firebase/firestore';
import { db } from '@/config/firebase';


/**
 * Subscribes to the newest 60 listings from Firestore.
 * @param {function} callback
 * @param {function} onError
 */
export function subscribeToListings(callback, onError) {
  const q = query(collection(db, 'listings'), orderBy('createdAt', 'desc'), limit(60));
  return onSnapshot(
    q,
    (snapshot) => {
      const data = snapshot.docs.map((d) => ({ ...d.data(), id: d.id }));
      callback(data);
    },
    onError
  );
}

/**
 * Subscribes to the newest 60 listings for a specific campus/college.
 * Requires composite index (sellerCollege ASC, createdAt DESC).
 * @param {string} college
 * @param {function} callback
 * @param {function} onError
 */
export function subscribeToCampusListings(college, callback, onError) {
  const q = query(
    collection(db, 'listings'),
    where('sellerCollege', '==', college),
    orderBy('createdAt', 'desc'),
    limit(60)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const data = snapshot.docs.map((d) => ({ ...d.data(), id: d.id }));
      callback(data);
    },
    onError
  );
}

/**
 * Subscribes to the newest 60 listings for a specific college area (`areaKey`).
 * Requires composite index (areaKey ASC, createdAt DESC).
 * @param {string} areaKey
 * @param {function} callback
 * @param {function} onError
 */
export function subscribeToAreaListings(areaKey, callback, onError) {
  const q = query(
    collection(db, 'listings'),
    where('areaKey', '==', areaKey),
    orderBy('createdAt', 'desc'),
    limit(60)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const data = snapshot.docs.map((d) => ({ ...d.data(), id: d.id }));
      callback(data);
    },
    onError
  );
}

/**
 * Fetches a single listing by ID.
 * @param {string} id
 */
export async function fetchListingById(id) {
  const snap = await getDoc(doc(db, 'listings', id));
  return snap.exists() ? { ...snap.data(), id: snap.id } : null;
}

/**
 * Fetches all listings by a specific seller.
 * @param {string} sellerId
 */
export async function fetchListingsBySeller(sellerId) {
  const q = query(collection(db, 'listings'), where('sellerId', '==', sellerId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ ...d.data(), id: d.id }));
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
