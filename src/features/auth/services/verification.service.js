import { sendEmailVerification as firebaseSendEmailVerification } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import { uploadVerificationImage } from '@/config/cloudinary';

function makeError(message, code, cause) {
  const err = new Error(message);
  if (code) err.code = code;
  if (cause) err.cause = cause;
  return err;
}

/**
 * Sends Firebase's built-in email verification link to the current user.
 */
export async function sendVerificationEmail() {
  const user = auth.currentUser;
  if (!user) throw makeError('Please sign in again.', 'auth/no-current-user');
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
 * Submits or resubmits a college ID verification request:
 * 1. Reloads auth user & forces ID token refresh so email_verified claim is current.
 * 2. Checks existing verificationRequests/{uid} via getDoc:
 *    - pending  → throws friendly "already under review" error
 *    - approved → throws coded "already approved" error (caller refreshes user)
 *    - rejected → uploads new photo and resubmits via updateDoc
 *    - none     → uploads photo and creates via setDoc
 * Each await is wrapped separately so console logs pinpoint the exact failing operation.
 * @param {string} userId
 * @param {string} collegeId
 * @param {File} idFile
 */
export async function submitCollegeId(userId, collegeId, idFile) {
  const trimmedCollegeId = String(collegeId || '').trim();
  if (!trimmedCollegeId || trimmedCollegeId.length > 40) {
    throw makeError('College ID must be between 1 and 40 characters.', 'validation/college-id');
  }

  // 1. Guarantee fresh Auth state and email_verified token claim
  const u = auth.currentUser;
  if (!u) {
    throw makeError('Please sign in again', 'auth/no-current-user');
  }

  try {
    await u.reload();
  } catch (err) {
    console.error('[verification] u.reload failed:', { code: err?.code, message: err?.message });
    throw makeError("We couldn't refresh your session. Please sign in again.", err?.code || 'auth/reload-failed', err);
  }

  if (!u.emailVerified) {
    throw makeError('Please verify your email first', 'auth/email-not-verified');
  }

  try {
    await u.getIdToken(true);
  } catch (err) {
    console.error('[verification] u.getIdToken(true) failed:', { code: err?.code, message: err?.message });
    throw makeError("We couldn't refresh your session. Please try again.", err?.code || 'auth/token-refresh-failed', err);
  }

  // Always target the authenticated user's own document
  const uid = u.uid;
  const reqRef = doc(db, 'verificationRequests', uid);

  // 2. Check existing request before uploading so we know create vs resubmit
  let existingSnap;
  try {
    existingSnap = await getDoc(reqRef);
  } catch (err) {
    console.error('[verification] getDoc(verificationRequests) failed:', { code: err?.code, message: err?.message, uid });
    if (err?.code === 'permission-denied') {
      throw makeError("We couldn't submit your request. Refresh your session and try again.", 'permission-denied', err);
    }
    throw makeError("Couldn't check your existing verification status. Please try again.", err?.code || 'firestore/read-failed', err);
  }

  let isResubmit = false;
  if (existingSnap.exists()) {
    const existingStatus = existingSnap.data()?.status;
    if (existingStatus === 'pending') {
      throw makeError('Your verification is already under review', 'verification/already-pending');
    }
    if (existingStatus === 'approved') {
      throw makeError('You are already verified', 'verification/already-approved');
    }
    if (existingStatus === 'rejected') {
      isResubmit = true;
    } else {
      console.error('[verification] Unexpected existing status:', { status: existingStatus, uid });
      throw makeError("We couldn't submit your request. Refresh your session and try again.", 'permission-denied');
    }
  }

  // 3. Upload the ID photo to Cloudinary
  let imageUrl;
  try {
    imageUrl = await uploadVerificationImage(idFile);
  } catch (err) {
    console.error('[verification] uploadVerificationImage failed:', { code: err?.code, message: err?.message });
    throw makeError("Couldn't upload your ID photo. Please try again with a JPG, PNG, or WebP image.", err?.code || 'upload/failed', err);
  }

  // 4. Write verification request (updateDoc on rejected resubmission, setDoc for new)
  if (isResubmit) {
    try {
      await updateDoc(reqRef, {
        collegeId: trimmedCollegeId,
        imageUrl,
        status: 'pending',
        submittedAt: serverTimestamp(),
      });
    } catch (err) {
      console.error('[verification] updateDoc(verificationRequests) failed:', { code: err?.code, message: err?.message, uid });
      if (err?.code === 'permission-denied') {
        throw makeError("We couldn't submit your request. Refresh your session and try again.", 'permission-denied', err);
      }
      throw makeError("Couldn't resubmit your verification request. Please try again.", err?.code || 'firestore/update-failed', err);
    }
  } else {
    try {
      await setDoc(reqRef, {
        userId: uid,
        collegeId: trimmedCollegeId,
        imageUrl,
        status: 'pending',
        submittedAt: serverTimestamp(),
      });
    } catch (err) {
      console.error('[verification] setDoc(verificationRequests) failed:', { code: err?.code, message: err?.message, uid });
      if (err?.code === 'permission-denied') {
        throw makeError("We couldn't submit your request. Refresh your session and try again.", 'permission-denied', err);
      }
      throw makeError("Couldn't save your verification request. Please try again.", err?.code || 'firestore/create-failed', err);
    }
  }
}

/**
 * Subscribes to the verification request document for a user.
 * @param {string} userId
 * @param {function} callback - called with the document data or null
 * @returns {function} unsubscribe
 */
export function subscribeToVerificationRequest(userId, callback) {
  const reqRef = doc(db, 'verificationRequests', userId);
  return onSnapshot(
    reqRef,
    (snap) => {
      callback(snap.exists() ? snap.data() : null);
    },
    (err) => {
      console.warn('[verification] request listener error:', { code: err?.code, message: err?.message });
      callback(null);
    }
  );
}
