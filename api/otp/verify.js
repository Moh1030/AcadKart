import { getAdminAuth, getAdminDb, verifyBearerToken } from '../_lib/firebaseAdmin.js';
import { evaluateVerifyState, isValidOtpFormat } from '../_lib/otp.js';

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
  if (!pepper) {
    return res.status(500).json({ error: 'Server verification is not configured' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid request body' });
    }
  }

  const code = typeof body?.code === 'string' ? body.code.trim() : '';
  if (!isValidOtpFormat(code)) {
    return res.status(400).json({ error: 'Enter a valid 6-digit code' });
  }

  const adminAuth = getAdminAuth();
  const db = getAdminDb();
  const otpRef = db.collection('emailOtps').doc(uid);

  // Idempotent: if already verified on Auth, clean up any stale OTP doc and succeed
  try {
    const authUser = await adminAuth.getUser(uid);
    if (authUser.emailVerified) {
      await otpRef.delete().catch(() => {});
      return res.status(200).json({ ok: true, alreadyVerified: true });
    }
  } catch {
    return res.status(401).json({ error: 'Please sign in again' });
  }

  const now = Date.now();
  let outcome;
  try {
    outcome = await db.runTransaction(async (tx) => {
      const snap = await tx.get(otpRef);
      const docData = snap.exists ? snap.data() : null;
      const result = evaluateVerifyState(docData, now, pepper, uid, code);

      if (result.action === 'delete' && snap.exists) {
        tx.delete(otpRef);
      } else if (result.action === 'increment') {
        tx.update(otpRef, { attempts: result.nextAttempts });
      }
      return result;
    });
  } catch (err) {
    console.error('[otp/verify] transaction failed:', err?.message || err);
    return res.status(500).json({ error: "Couldn't verify code right now. Please try again." });
  }

  if (!outcome.ok) {
    const payload = { error: outcome.error };
    if (typeof outcome.attemptsLeft === 'number') {
      payload.attemptsLeft = outcome.attemptsLeft;
    }
    return res.status(outcome.status).json(payload);
  }

  try {
    await adminAuth.updateUser(uid, { emailVerified: true });
  } catch (err) {
    console.error('[otp/verify] updateUser failed:', err?.message || err);
    return res.status(500).json({ error: "Couldn't complete verification. Please try again." });
  }

  return res.status(200).json({ ok: true });
}
