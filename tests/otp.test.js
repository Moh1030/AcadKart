import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  generateOtpCode,
  isValidOtpFormat,
  hashOtp,
  verifyOtpHash,
  maskEmail,
  checkSendRateLimit,
  evaluateVerifyState,
  OTP_TTL_MS,
  RESEND_COOLDOWN_MS,
  RATE_WINDOW_MS,
  MAX_SENDS_PER_HOUR,
  MAX_VERIFY_ATTEMPTS,
} from '../api/_lib/otp.js';

const PEPPER = 'test-pepper-at-least-32-bytes-long-123456';

describe('api/_lib/otp.js', () => {
  it('generates 6-digit zero-padded OTP codes', () => {
    for (let i = 0; i < 20; i++) {
      const code = generateOtpCode();
      assert.equal(code.length, 6);
      assert.equal(isValidOtpFormat(code), true);
    }
    assert.equal(isValidOtpFormat('12345'), false);
    assert.equal(isValidOtpFormat('12a456'), false);
    assert.equal(isValidOtpFormat('1234567'), false);
  });

  it('hashes and compares with HMAC-SHA256 + timingSafeEqual', () => {
    const h1 = hashOtp(PEPPER, 'uid1', '042918');
    const h2 = hashOtp(PEPPER, 'uid1', '042918');
    assert.equal(h1, h2);
    assert.equal(verifyOtpHash(PEPPER, 'uid1', '042918', h1), true);
    assert.equal(verifyOtpHash(PEPPER, 'uid1', '042919', h1), false);
    assert.equal(verifyOtpHash(PEPPER, 'uid2', '042918', h1), false);
    assert.equal(verifyOtpHash(PEPPER, 'uid1', '042918', ''), false);
  });

  it('masks email addresses cleanly', () => {
    assert.equal(maskEmail('mohit@gmail.com'), 'm***@gmail.com');
    assert.equal(maskEmail('a@college.edu'), 'a***@college.edu');
    assert.equal(maskEmail('invalid'), 'your email');
  });

  it('enforces 60s resend cooldown and max 5 sends per rolling hour', () => {
    const now = 1_000_000;
    const first = checkSendRateLimit(null, now);
    assert.equal(first.allowed, true);
    assert.equal(first.sentCount, 1);

    // 10s later -> blocked by cooldown
    const tooSoon = checkSendRateLimit({ lastSentAt: now, windowStart: now, sentCount: 1 }, now + 10_000);
    assert.equal(tooSoon.allowed, false);
    assert.equal(tooSoon.retryAfterSec, 50);

    // 61s later -> allowed (count 2)
    const afterCooldown = checkSendRateLimit({ lastSentAt: now, windowStart: now, sentCount: 1 }, now + RESEND_COOLDOWN_MS + 1000);
    assert.equal(afterCooldown.allowed, true);
    assert.equal(afterCooldown.sentCount, 2);

    // 5 sends already in window -> blocked until window resets
    const capped = checkSendRateLimit(
      { lastSentAt: now, windowStart: now, sentCount: MAX_SENDS_PER_HOUR },
      now + 10 * 60 * 1000
    );
    assert.equal(capped.allowed, false);
    assert.ok(capped.retryAfterSec > 0);

    // After rolling hour -> resets to 1
    const reset = checkSendRateLimit(
      { lastSentAt: now, windowStart: now, sentCount: MAX_SENDS_PER_HOUR },
      now + RATE_WINDOW_MS + 1000
    );
    assert.equal(reset.allowed, true);
    assert.equal(reset.sentCount, 1);
  });

  it('handles missing, expired, wrong attempts, lock at 5, and success', () => {
    const now = 5_000_000;
    const hash = hashOtp(PEPPER, 'u1', '654321');

    // Missing doc
    const missing = evaluateVerifyState(null, now, PEPPER, 'u1', '654321');
    assert.equal(missing.ok, false);
    assert.equal(missing.status, 400);
    assert.equal(missing.error, 'Code expired, request a new one');

    // Expired doc
    const expired = evaluateVerifyState(
      { hash, expiresAt: now - 1, attempts: 0 },
      now,
      PEPPER,
      'u1',
      '654321'
    );
    assert.equal(expired.ok, false);
    assert.equal(expired.status, 400);
    assert.equal(expired.action, 'delete');

    // Wrong code increments attempts
    const wrong = evaluateVerifyState(
      { hash, expiresAt: now + OTP_TTL_MS, attempts: 0 },
      now,
      PEPPER,
      'u1',
      '000000'
    );
    assert.equal(wrong.ok, false);
    assert.equal(wrong.status, 400);
    assert.equal(wrong.action, 'increment');
    assert.equal(wrong.nextAttempts, 1);
    assert.equal(wrong.attemptsLeft, MAX_VERIFY_ATTEMPTS - 1);

    // 5th wrong attempt deletes and returns 429
    const fifth = evaluateVerifyState(
      { hash, expiresAt: now + OTP_TTL_MS, attempts: MAX_VERIFY_ATTEMPTS - 1 },
      now,
      PEPPER,
      'u1',
      '000000'
    );
    assert.equal(fifth.ok, false);
    assert.equal(fifth.status, 429);
    assert.equal(fifth.action, 'delete');

    // Already locked
    const locked = evaluateVerifyState(
      { hash, expiresAt: now + OTP_TTL_MS, attempts: MAX_VERIFY_ATTEMPTS },
      now,
      PEPPER,
      'u1',
      '654321'
    );
    assert.equal(locked.ok, false);
    assert.equal(locked.status, 429);
    assert.equal(locked.action, 'delete');

    // Valid code
    const ok = evaluateVerifyState(
      { hash, expiresAt: now + OTP_TTL_MS, attempts: 2 },
      now,
      PEPPER,
      'u1',
      '654321'
    );
    assert.equal(ok.ok, true);
    assert.equal(ok.status, 200);
    assert.equal(ok.action, 'delete');
  });
});
