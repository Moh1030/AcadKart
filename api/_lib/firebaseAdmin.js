import { initializeApp, getApps, getApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

function loadServiceAccount() {
  const b64 = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;
  if (!b64) {
    throw new Error('Missing FIREBASE_SERVICE_ACCOUNT_BASE64 environment variable');
  }
  const raw = Buffer.from(b64, 'base64').toString('utf8');
  return JSON.parse(raw);
}

function getAdminApp() {
  if (getApps().length > 0) return getApp();
  return initializeApp({
    credential: cert(loadServiceAccount()),
  });
}

export function getAdminAuth() {
  return getAuth(getAdminApp());
}

export function getAdminDb() {
  return getFirestore(getAdminApp());
}

/**
 * Verifies Authorization: Bearer <idToken> using Firebase Admin Auth.
 * Never logs the token.
 * @returns {Promise<import('firebase-admin/auth').DecodedIdToken>}
 */
export async function verifyBearerToken(req) {
  const header = req.headers?.authorization || req.headers?.Authorization || '';
  if (typeof header !== 'string' || !header.startsWith('Bearer ')) {
    const err = new Error('Please sign in again');
    err.statusCode = 401;
    throw err;
  }
  const token = header.slice(7).trim();
  if (!token) {
    const err = new Error('Please sign in again');
    err.statusCode = 401;
    throw err;
  }
  try {
    return await getAdminAuth().verifyIdToken(token);
  } catch {
    const err = new Error('Please sign in again');
    err.statusCode = 401;
    throw err;
  }
}
