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

/**
 * Service to retrieve a user document from Firestore.
 * @param {string} uid
 */
export async function fetchUserDoc(uid) {
  const userRef = doc(db, 'users', uid);
  const snap = await getDoc(userRef);
  return snap.exists() ? snap.data() : null;
}

/**
 * Service to write/update a user document in Firestore.
 * @param {string} uid
 * @param {object} data
 */
export async function createUserDoc(uid, data) {
  const userRef = doc(db, 'users', uid);
  await setDoc(userRef, data);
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
