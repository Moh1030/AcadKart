import { sendEmailVerification as firebaseSendEmailVerification } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import { uploadVerificationImage } from '@/config/cloudinary';

function makeError(message, code, failedOperation, cause) {
  const err = new Error(message);
  if (code) err.code = code;
  if (failedOperation) err.failedOperation = failedOperation;
  if (cause) err.cause = cause;
  return err;
}

/**
 * DEV-ONLY diagnostic snapshot for debugging permission-denied on /verify.
 * Returns null in production builds (tree-shaken via import.meta.env.DEV).
 */
export async function collectVerificationDiagnostics(failedOperation = 'unknown', errorCode = null) {
  if (!import.meta.env.DEV) return null;

  const u = auth.currentUser;
  const base = {
    projectId: auth?.app?.options?.projectId || null,
    uid: u?.uid || null,
    clientEmailVerified: Boolean(u?.emailVerified),
    tokenEmailVerified: null,
    signInProvider: u?.providerData?.[0]?.providerId || null,
    existingRequest: null,
    failedOperation,
    errorCode,
  };

  if (!u) return base;

  try {
    const tokenResult = await u.getIdTokenResult(true);
    base.tokenEmailVerified = Boolean(tokenResult?.claims?.email_verified);
  } catch (err) {
    base.tokenEmailVerified = `error:${err?.code || err?.message || 'unknown'}`;
  }

  try {
    const snap = await getDoc(doc(db, 'verificationRequests', u.uid));
    base.existingRequest = snap.exists()
      ? { exists: true, status: snap.data()?.status ?? null }
      : { exists: false, status: null };
  } catch (err) {
    base.existingRequest = {
      exists: 'unknown',
      status: null,
      errorCode: err?.code || err?.message || 'unknown',
    };
  }

  return base;
}

/**
 * Sends Firebase's built-in email verification link to the current user.
 */
export async function sendVerificationEmail() {
  const user = auth.currentUser;
  if (!user) throw makeError('Please sign in again.', 'auth/no-current-user', 'sendVerificationEmail');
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
 * 1. Reloads auth user & forces ID token refresh; verifies token email_verified claim.
 * 2. Checks existing verificationRequests/{uid} via getDoc:
 *    - pending  → throws verification/already-pending
 *    - approved → throws verification/already-approved
 *    - rejected → uploads new photo and resubmits via updateDoc
 *    - none     → uploads photo and creates via setDoc
 * Each await is wrapped separately and attaches `failedOperation` + `code` to thrown errors.
 */
export async function submitCollegeId(userId, collegeId, idFile) {
  const trimmedCollegeId = String(collegeId || '').trim();
  if (!trimmedCollegeId || trimmedCollegeId.length > 40) {
    throw makeError('College ID must be between 1 and 40 characters.', 'validation/college-id', 'validate');
  }

  // 1. Guarantee fresh Auth state and email_verified token claim
  const u = auth.currentUser;
  if (!u) {
    throw makeError('Please sign in again', 'auth/no-current-user', 'auth');
  }

  try {
    await u.reload();
  } catch (err) {
    console.error('[verification] u.reload failed:', { code: err?.code, message: err?.message });
    throw makeError("We couldn't refresh your session. Please sign in again.", err?.code || 'auth/reload-failed', 'reload', err);
  }

  if (!u.emailVerified) {
    throw makeError('Please verify your email first', 'auth/email-not-verified', 'reload');
  }

  try {
    await u.getIdToken(true);
    const tokenResult = await u.getIdTokenResult(false);
    if (!tokenResult?.claims?.email_verified) {
      throw makeError('Please verify your email again', 'auth/token-email-unverified', 'tokenRefresh');
    }
  } catch (err) {
    if (err?.code === 'auth/token-email-unverified') throw err;
    console.error('[verification] u.getIdToken(true) failed:', { code: err?.code, message: err?.message });
    throw makeError("We couldn't refresh your session. Please try again.", err?.code || 'auth/token-refresh-failed', 'tokenRefresh', err);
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
      throw makeError("We couldn't submit your request. Refresh your session and try again.", 'permission-denied', 'getDoc', err);
    }
    throw makeError("Couldn't check your existing verification status. Please try again.", err?.code || 'firestore/read-failed', 'getDoc', err);
  }

  let isResubmit = false;
  if (existingSnap.exists()) {
    const existingStatus = existingSnap.data()?.status;
    if (existingStatus === 'pending') {
      throw makeError('Your verification is already under review', 'verification/already-pending', 'getDoc');
    }
    if (existingStatus === 'approved') {
      throw makeError('You are already verified', 'verification/already-approved', 'getDoc');
    }
    if (existingStatus === 'rejected') {
      isResubmit = true;
    } else {
      console.error('[verification] Unexpected existing status:', { status: existingStatus, uid });
      throw makeError("We couldn't submit your request. Refresh your session and try again.", 'permission-denied', 'getDoc');
    }
  }

  // 3. Upload the ID photo to Cloudinary
  let imageUrl;
  try {
    imageUrl = await uploadVerificationImage(idFile);
  } catch (err) {
    console.error('[verification] uploadVerificationImage failed:', { code: err?.code, message: err?.message });
    throw makeError("Couldn't upload your ID photo. Please try again with a JPG, PNG, or WebP image.", err?.code || 'upload/failed', 'upload', err);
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
        throw makeError("We couldn't submit your request. Refresh your session and try again.", 'permission-denied', 'updateDoc', err);
      }
      throw makeError("Couldn't resubmit your verification request. Please try again.", err?.code || 'firestore/update-failed', 'updateDoc', err);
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
        throw makeError("We couldn't submit your request. Refresh your session and try again.", 'permission-denied', 'setDoc', err);
      }
      throw makeError("Couldn't save your verification request. Please try again.", err?.code || 'firestore/create-failed', 'setDoc', err);
    }
  }
}

/**
 * Subscribes to the verification request document for a user.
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
