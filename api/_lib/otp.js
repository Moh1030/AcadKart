import crypto from 'node:crypto';

export const OTP_LENGTH = 6;
export const OTP_TTL_MS = 10 * 60 * 1000;
export const RESEND_COOLDOWN_MS = 60 * 1000;
export const RESEND_COOLDOWN_SEC = 60;
export const RATE_WINDOW_MS = 60 * 60 * 1000;
export const MAX_SENDS_PER_HOUR = 5;
export const MAX_VERIFY_ATTEMPTS = 5;

export function generateOtpCode() {
  return String(crypto.randomInt(0, 1_000_000)).padStart(OTP_LENGTH, '0');
}

export function isValidOtpFormat(code) {
  return typeof code === 'string' && /^\d{6}$/.test(code);
}

export function hashOtp(pepper, uid, code) {
  if (!pepper || typeof pepper !== 'string') {
    throw new Error('OTP_PEPPER is not configured');
  }
  return crypto
    .createHmac('sha256', pepper)
    .update(`${uid}:${code}`)
    .digest('hex');
}

export function verifyOtpHash(pepper, uid, code, expectedHash) {
  if (typeof expectedHash !== 'string' || !expectedHash) return false;
  const computed = hashOtp(pepper, uid, code);
  const a = Buffer.from(computed, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length || a.length === 0) return false;
  return crypto.timingSafeEqual(a, b);
}

export function maskEmail(email) {
  if (typeof email !== 'string' || !email.includes('@')) return 'your email';
  const [local, domain] = email.split('@');
  const first = local.slice(0, 1) || '';
  return `${first}***@${domain}`;
}

/**
 * Pure rate-limit check for /api/otp/send.
 * Enforces 60s resend cooldown and max 5 sends per rolling hour.
 */
export function checkSendRateLimit(existing, now = Date.now()) {
  if (!existing) {
    return {
      allowed: true,
      windowStart: now,
      sentCount: 1,
    };
  }

  const lastSentAt = Number(existing.lastSentAt) || 0;
  if (lastSentAt > 0 && now - lastSentAt < RESEND_COOLDOWN_MS) {
    const retryAfterSec = Math.max(1, Math.ceil((RESEND_COOLDOWN_MS - (now - lastSentAt)) / 1000));
    return { allowed: false, retryAfterSec };
  }

  const windowStart = Number(existing.windowStart) || 0;
  const prevCount = Number(existing.sentCount) || 0;
  const insideWindow = windowStart > 0 && now - windowStart < RATE_WINDOW_MS;

  if (insideWindow && prevCount >= MAX_SENDS_PER_HOUR) {
    const retryAfterSec = Math.max(1, Math.ceil((RATE_WINDOW_MS - (now - windowStart)) / 1000));
    return { allowed: false, retryAfterSec };
  }

  return {
    allowed: true,
    windowStart: insideWindow ? windowStart : now,
    sentCount: insideWindow ? prevCount + 1 : 1,
  };
}

/**
 * Pure state evaluation for /api/otp/verify.
 * Caller applies the returned action inside a Firestore transaction.
 */
export function evaluateVerifyState(docData, now, pepper, uid, code) {
  if (!docData) {
    return {
      ok: false,
      status: 400,
      action: 'none',
      error: 'Code expired, request a new one',
    };
  }

  const expiresAt = Number(docData.expiresAt) || 0;
  if (expiresAt <= now) {
    return {
      ok: false,
      status: 400,
      action: 'delete',
      error: 'Code expired, request a new one',
    };
  }

  const attempts = Number(docData.attempts) || 0;
  if (attempts >= MAX_VERIFY_ATTEMPTS) {
    return {
      ok: false,
      status: 429,
      action: 'delete',
      error: 'Too many attempts, request a new code',
    };
  }

  if (!verifyOtpHash(pepper, uid, code, docData.hash)) {
    const nextAttempts = attempts + 1;
    if (nextAttempts >= MAX_VERIFY_ATTEMPTS) {
      return {
        ok: false,
        status: 429,
        action: 'delete',
        attemptsLeft: 0,
        error: 'Too many attempts, request a new code',
      };
    }
    return {
      ok: false,
      status: 400,
      action: 'increment',
      nextAttempts,
      attemptsLeft: MAX_VERIFY_ATTEMPTS - nextAttempts,
      error: 'Invalid code, try again',
    };
  }

  return {
    ok: true,
    status: 200,
    action: 'delete',
  };
}
