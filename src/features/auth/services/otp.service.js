import { auth } from '@/config/firebase';

const API_BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/+$/, '');

function makeApiError(message, status, retryAfterSec) {
  const err = new Error(message);
  err.status = status;
  if (typeof retryAfterSec === 'number') {
    err.retryAfterSec = retryAfterSec;
  }
  return err;
}

async function getBearerHeader() {
  const user = auth.currentUser;
  if (!user) {
    throw makeApiError('Please sign in again', 401);
  }
  const token = await user.getIdToken();
  return `Bearer ${token}`;
}

async function postJson(path, body) {
  const authorization = await getBearerHeader();
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authorization,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw makeApiError("Couldn't reach the server. Try again.", 0);
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    if (res.status === 401) {
      throw makeApiError('Please sign in again', 401);
    }
    const retryAfterSec =
      typeof data?.retryAfterSec === 'number' ? data.retryAfterSec : undefined;
    const message =
      data?.error ||
      (res.status === 429 && retryAfterSec
        ? `Please wait ${retryAfterSec}s before requesting another code`
        : "Couldn't complete verification. Please try again.");
    throw makeApiError(message, res.status, retryAfterSec);
  }

  return data || {};
}

/**
 * Requests a 6-digit email OTP for the authenticated user's email address.
 * @returns {Promise<{ ok?: boolean, alreadyVerified?: boolean, maskedEmail?: string, cooldownSec?: number }>}
 */
export async function requestEmailOtp() {
  return await postJson('/api/otp/send');
}

/**
 * Verifies a 6-digit email OTP via the server.
 * Throws Error(serverMessage) on non-2xx so KineticOtpInput displays it.
 * @param {string} code
 * @returns {Promise<boolean>}
 */
export async function verifyEmailOtp(code) {
  await postJson('/api/otp/verify', { code });
  return true;
}
