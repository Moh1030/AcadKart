import { setDoc, doc, getDoc } from 'firebase/firestore';
import emailjs from '@emailjs/browser';
import { db } from '@/config/firebase';


const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID || '';
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || '';
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || '';

/**
 * Sends an OTP verification code to user email and records it in Firestore.
 * @param {string} email - The destination email address
 * @param {string} userId - The user ID associated with this code
 */
export async function sendOtpCode(email, userId) {
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

  try {
    await setDoc(doc(db, 'otpCodes', userId), {
      uid: userId,
      code,
      expiresAt,
      verified: false,
    });
  } catch (e) {
    console.warn('Failed to write OTP code to Firestore (permission error?):', e);
  }

  try {
    if (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID || !EMAILJS_PUBLIC_KEY) {
      console.warn('EmailJS is not configured — set VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID and VITE_EMAILJS_PUBLIC_KEY in .env');
    } else {
      const timeStr = new Date(expiresAt).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      });
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          to_email: email,
          code,
          time: timeStr,
        },
        { publicKey: EMAILJS_PUBLIC_KEY }
      );
    }
  } catch (e) {
    console.warn('Failed to send OTP email via EmailJS:', e);
  }

  return code;
}

/**
 * Fetches the OTP code record for a specific user.
 * @param {string} userId
 */
export async function fetchOtpCode(userId) {
  const otpRef = doc(db, 'otpCodes', userId);
  const snap = await getDoc(otpRef);
  return snap.exists() ? snap.data() : null;
}
