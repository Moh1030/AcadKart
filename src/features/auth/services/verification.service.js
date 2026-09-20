import { sendEmailVerification as firebaseSendEmailVerification } from 'firebase/auth';
import { doc, setDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import { uploadVerificationImage } from '@/config/cloudinary';

/**
 * Sends Firebase's built-in email verification link to the current user.
 */
export async function sendVerificationEmail() {
  const user = auth.currentUser;
  if (!user) throw new Error('No signed-in user');
  await firebaseSendEmailVerification(user);
}

/**
 * Checks whether the current user's email is verified by reloading their profile.
 * Returns true if verified.
 */
export async function checkEmailVerified() {
  const user = auth.currentUser;
  if (!user) return false;
  await user.reload();
  return user.emailVerified;
}

/**
 * Submits the college ID verification request: uploads the ID photo to Cloudinary
 * and creates a verificationRequests document.
 * @param {string} userId
 * @param {string} collegeId
 * @param {File} idFile
 */
export async function submitCollegeId(userId, collegeId, idFile) {
  // Upload the ID photo
  const imageUrl = await uploadVerificationImage(idFile);

  // Write verification request
  const reqRef = doc(db, 'verificationRequests', userId);
  await setDoc(reqRef, {
    userId,
    collegeId,
    imageUrl,
    status: 'pending',
    submittedAt: serverTimestamp(),
  });
}

/**
 * Subscribes to the verification request document for a user.
 * @param {string} userId
 * @param {function} callback - called with the document data or null
 * @returns {function} unsubscribe
 */
export function subscribeToVerificationRequest(userId, callback) {
  const reqRef = doc(db, 'verificationRequests', userId);
  return onSnapshot(reqRef, (snap) => {
    callback(snap.exists() ? snap.data() : null);
  }, (err) => {
    console.warn('Verification request listener error:', err);
    callback(null);
  });
}
