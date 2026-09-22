import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile as updateFirebaseProfile,
  signInWithPopup,
  GoogleAuthProvider,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '@/config/firebase';

// Keys that belong in the private subcollection, not the public user doc
const PRIVATE_KEYS = ['email', 'phone', 'collegeIdNo', 'referralCode'];

/**
 * Service to retrieve a user's PUBLIC document from Firestore.
 * Used when looking up OTHER users (profile, chat, etc.).
 * @param {string} uid
 */
export async function fetchUserDoc(uid) {
  const userRef = doc(db, 'users', uid);
  const snap = await getDoc(userRef);
  return snap.exists() ? { ...snap.data(), id: uid } : null;
}

/**
 * Service to retrieve the SIGNED-IN user's own data: public + private merged.
 * @param {string} uid
 */
export async function fetchOwnUserDoc(uid) {
  const userRef = doc(db, 'users', uid);
  const snap = await getDoc(userRef);
  if (!snap.exists()) return null;

  const publicData = { ...snap.data(), id: uid };

  // Try to read private sub-doc only if currently authenticated as this user
  if (auth.currentUser && auth.currentUser.uid === uid) {
    try {
      const privRef = doc(db, 'users', uid, 'private', 'info');
      const privSnap = await getDoc(privRef);
      if (privSnap.exists()) {
        return { ...publicData, ...privSnap.data() };
      }
    } catch {
      // Quietly fall back to public data if private doc doesn't exist or permissions haven't synced
    }
  }

  return publicData;
}

/**
 * Service to write/update a user document in Firestore.
 * Splits data into public doc and private subcollection doc.
 * @param {string} uid
 * @param {object} data
 */
export async function createUserDoc(uid, data) {
  const publicData = {};
  const privateData = {};

  for (const [key, value] of Object.entries(data)) {
    if (PRIVATE_KEYS.includes(key)) {
      privateData[key] = value;
    } else {
      publicData[key] = value;
    }
  }

  // Remove fields the rules forbid on the public doc
  delete publicData.verified;
  delete publicData.rating;
  delete publicData.ratingCount;
  delete publicData.emailVerified;

  const userRef = doc(db, 'users', uid);
  await setDoc(userRef, publicData);

  if (Object.keys(privateData).length > 0) {
    const privRef = doc(db, 'users', uid, 'private', 'info');
    await setDoc(privRef, privateData);
  }
}

/**
 * Service to authenticate with email and password.
 * @param {string} email
 * @param {string} password
 */
export async function signInWithEmail(email, password) {
  return await signInWithEmailAndPassword(auth, email, password);
}

/**
 * Service to create a new user account with email/password.
 * @param {string} email
 * @param {string} password
 * @param {string} fullName
 */
export async function signUpWithEmail(email, password, fullName) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateFirebaseProfile(cred.user, { displayName: fullName });
  return cred;
}

/**
 * Service to authenticate using Google popup.
 */
export async function signInWithGooglePopup() {
  const provider = new GoogleAuthProvider();
  return await signInWithPopup(auth, provider);
}

/**
 * Service to sign out the authenticated user.
 */
export async function signOutUser() {
  await firebaseSignOut(auth);
}

/**
 * Service to update user profile updates.
 * @param {string} uid
 * @param {object} updates
 */
export async function updateUserProfile(uid, updates) {
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, updates);
}
