import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile as updateFirebaseProfile,
  signInWithPopup,
  GoogleAuthProvider,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '@/config/firebase';

// Keys that belong strictly in users/{uid}/private/info — never on the public doc
const PRIVATE_KEYS = ['email', 'phone', 'collegeIdNo', 'referralCode', 'fullName', 'location'];
const PUBLIC_CREATE_KEYS = ['id', 'name', 'college', 'collegeState', 'collegeCity', 'avatarUrl', 'joinedAt', 'bio'];
const PUBLIC_UPDATE_KEYS = ['name', 'college', 'collegeState', 'collegeCity', 'avatarUrl', 'bio'];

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
 * Real-time subscription to a user's PUBLIC document so admin changes
 * (e.g. verified: true, rating updates) take effect immediately without reload.
 */
export function subscribeToUserDoc(uid, onData, onError) {
  const userRef = doc(db, 'users', uid);
  return onSnapshot(
    userRef,
    (snap) => {
      onData(snap.exists() ? { ...snap.data(), id: uid } : null);
    },
    onError
  );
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
        // Keep public security-critical fields authoritative over private/info
        return {
          ...privSnap.data(),
          ...publicData,
          id: uid,
          verified: publicData.verified === true,
        };
      }
    } catch {
      // Quietly fall back to public data if private doc doesn't exist or permissions haven't synced
    }
  }

  return publicData;
}

/**
 * Service to create a user document in Firestore.
 * Strictly routes allowlisted public keys to users/{uid} and private keys to users/{uid}/private/info.
 * @param {string} uid
 * @param {object} data
 */
export async function createUserDoc(uid, data) {
  const publicData = {};
  const privateData = {};

  for (const [key, value] of Object.entries(data)) {
    if (PRIVATE_KEYS.includes(key)) {
      privateData[key] = value;
    } else if (PUBLIC_CREATE_KEYS.includes(key)) {
      publicData[key] = value;
    }
  }

  const userRef = doc(db, 'users', uid);
  await setDoc(userRef, publicData);

  if (Object.keys(privateData).length > 0) {
    const privRef = doc(db, 'users', uid, 'private', 'info');
    await setDoc(privRef, privateData, { merge: true });
  }
}

/**
 * Service to authenticate with email and password.
 */
export async function signInWithEmail(email, password) {
  return await signInWithEmailAndPassword(auth, email, password);
}

/**
 * Service to create a new user account with email/password.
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
 * Service to update user profile fields.
 * Splits updates strictly: public allowlisted keys -> users/{uid},
 * private keys -> users/{uid}/private/info (merged).
 * @param {string} uid
 * @param {object} updates
 */
export async function updateUserProfile(uid, updates) {
  const publicPart = {};
  const privatePart = {};

  for (const [key, value] of Object.entries(updates || {})) {
    if (value === undefined) continue;
    if (PRIVATE_KEYS.includes(key)) {
      privatePart[key] = value;
    } else if (PUBLIC_UPDATE_KEYS.includes(key)) {
      publicPart[key] = value;
    }
  }

  if (Object.keys(publicPart).length > 0) {
    await updateDoc(doc(db, 'users', uid), publicPart);
  }

  if (Object.keys(privatePart).length > 0) {
    await setDoc(doc(db, 'users', uid, 'private', 'info'), privatePart, { merge: true });
  }
}
