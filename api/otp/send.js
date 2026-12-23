import { getAdminAuth, getAdminDb, verifyBearerToken } from '../_lib/firebaseAdmin.js';
import { sendOtpEmail } from '../_lib/mailer.js';
import {
  generateOtpCode,
  hashOtp,
  maskEmail,
  checkSendRateLimit,
  OTP_TTL_MS,
  RESEND_COOLDOWN_SEC,
} from '../_lib/otp.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let decoded;
  try {
    decoded = await verifyBearerToken(req);
  } catch (err) {
    return res.status(err.statusCode || 401).json({ error: 'Please sign in again' });
  }

  const uid = decoded.uid;
  const pepper = process.env.OTP_PEPPER;
  if (!pepper || !process.env.BREVO_API_KEY || !process.env.MAIL_FROM_EMAIL) {
    return res.status(500).json({ error: 'Email OTP service is not configured on the server' });
  }

  let authUser;
  try {
    authUser = await getAdminAuth().getUser(uid);
  } catch {
    return res.status(401).json({ error: 'Please sign in again' });
  }

  if (authUser.emailVerified) {
    return res.status(200).json({ alreadyVerified: true });
  }

  const targetEmail = authUser.email;
  if (!targetEmail) {
    return res.status(400).json({ error: 'No email address found on this account' });
  }

  let db;
  try {
    db = getAdminDb();
  } catch (err) {
    console.error('[otp/send] admin init failed:', err?.message || err);
    return res.status(500).json({ error: 'Server verification is not configured' });
  }
  const otpRef = db.collection('emailOtps').doc(uid);
  const now = Date.now();
  const code = generateOtpCode();
  const hash = hashOtp(pepper, uid, code);

  let rateResult;
  try {
    rateResult = await db.runTransaction(async (tx) => {
      const snap = await tx.get(otpRef);
      const existing = snap.exists ? snap.data() : null;
      const check = checkSendRateLimit(existing, now);
      if (!check.allowed) {
        return check;
      }
      tx.set(otpRef, {
        hash,
        expiresAt: now + OTP_TTL_MS,
        attempts: 0,
        sentCount: check.sentCount,
        windowStart: check.windowStart,
        lastSentAt: now,
        email: targetEmail,
      });
      return check;
    });
  } catch (err) {
    console.error('[otp/send] transaction failed:', err?.message || err);
    return res.status(500).json({ error: "Couldn't generate verification code. Please try again." });
  }

  if (!rateResult.allowed) {
    return res.status(429).json({
      error: `Please wait ${rateResult.retryAfterSec}s before requesting another code`,
      retryAfterSec: rateResult.retryAfterSec,
    });
  }

  try {
    await sendOtpEmail({ to: targetEmail, code, brandName: 'Acadkart' });
  } catch (err) {
    console.error('[otp/send] mailer failed:', err?.message || err);
    try {
      await otpRef.delete();
    } catch {
      // ignore cleanup error
    }
    return res.status(502).json({ error: "Couldn't send verification email. Please try again." });
  }

  return res.status(200).json({
    ok: true,
    maskedEmail: maskEmail(targetEmail),
    cooldownSec: RESEND_COOLDOWN_SEC,
  });
}
