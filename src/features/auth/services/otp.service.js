import { auth } from '@/config/firebase';

const API_BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/+$/, '');

function makeApiError(message, status, retryAfterSec, code) {
  const err = new Error(message);
  err.status = status;
  if (typeof retryAfterSec === 'number') {
    err.retryAfterSec = retryAfterSec;
  }
  if (code) {
    err.code = code;
  }
  return err;
}

async function getBearerHeader() {
  const user = auth.currentUser;
  if (!user) {
    throw makeApiError('Please sign in again', 401, undefined, 'otp/unauthorized');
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
    throw makeApiError(
      "Couldn't reach the OTP server. Use a verification link instead.",
      0,
      undefined,
      'otp/api-unavailable'
    );
  }

  const contentType = res.headers?.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  let data = null;
  if (isJson) {
    try {
      data = await res.json();
    } catch {
      data = null;
    }
  }

  // Vite dev/preview returns 200 HTML (index.html) or 404/405 when /api is not mounted
  if (!isJson || res.status === 404 || res.status === 405) {
    throw makeApiError(
      'Email OTP service is not configured on this server. Use a verification link instead.',
      res.status,
      undefined,
      'otp/api-unavailable'
    );
  }

  if (!res.ok) {
    if (res.status === 401) {
      throw makeApiError('Please sign in again', 401, undefined, 'otp/unauthorized');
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

  if (!data || (!data.ok && !data.alreadyVerified)) {
    throw makeApiError(
      'Email OTP service returned an invalid response. Use a verification link instead.',
      res.status,
      undefined,
      'otp/invalid-response'
    );
  }

  return data;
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
