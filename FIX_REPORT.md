# 6-Digit Email OTP Verification Report

> **Note:** The original `KineticOtpInput.tsx` snippet was not attached to the prompt. `src/components/ui/KineticOtpInput.jsx` was implemented directly from every requirement in Step 1 (`motion/react`, `lucide-react`, `src/utils/cn.js`, strict 3-color palette, single hidden `one-time-code` input, `layoutId` sliding active ring, opacity pulse verifying wave, mint matched checks, joined solid-plum error shake block with `AlertCircle`, no demo fallback, no hardcoded code). Paste your `.tsx` if you'd like exact motion timing matched verbatim.

## Files Added / Changed

- **UI Component & Helper:**
  - `src/utils/cn.js` (new) — minimal `cn = (...a) => a.filter(Boolean).join(' ')` helper (no `clsx`/`tailwind-merge`).
  - `src/components/ui/KineticOtpInput.jsx` (new) — palette-strict 6-digit OTP input with `one-time-code` autofill, paste support, sliding `layoutId` active border, opacity pulse verifying state, mint success checks, joined solid-plum shake error state, live region a11y, and reduced-motion fallbacks. Throws immediately if `onVerify`/`onComplete` is missing.
- **Vercel Serverless API (`/api`):**
  - `api/_lib/firebaseAdmin.js` (new) — singleton `firebase-admin` initializer from `FIREBASE_SERVICE_ACCOUNT_BASE64` + `verifyBearerToken` (401 on missing/invalid token, never logs tokens).
  - `api/_lib/otp.js` (new) — pure crypto & rate-limit helpers (`crypto.randomInt`, `HMAC-SHA256`, `crypto.timingSafeEqual`, `maskEmail`, 60s cooldown / 5 sends per rolling hour, 10-min TTL, 5 max verify attempts).
  - `api/_lib/mailer.js` (new) — Brevo REST API mailer (`POST https://api.brevo.com/v3/smtp/email`) with plain-text + inline-styled HTML (`#faf6ee` bg, `#593c8f` text, `#a8d5ba` code card).
  - `api/otp/send.js` (new) — `POST`-only, same-origin, Bearer token auth, checks `emailVerified`, runs Firestore transaction on `emailOtps/{uid}`, sends email to the Auth record's email (never client-supplied), deletes stored hash and returns `502` if mailer fails.
  - `api/otp/verify.js` (new) — `POST`-only, same-origin, Bearer token auth, validates `/^\d{6}$/`, idempotent if already verified, transactional verify/increment/lock/delete, then sets `admin.auth().updateUser(uid, { emailVerified: true })`.
  - `package.json` / `package-lock.json` — added `firebase-admin` dependency.
  - `vercel.json` (new) — SPA rewrite excluding `/api/*`.
- **Client Service & Auth UI:**
  - `src/features/auth/services/otp.service.js` (new) — `requestEmailOtp()` and `verifyEmailOtp(code)` using optional `VITE_API_BASE` and Bearer ID token; preserves `status` and `retryAfterSec` on thrown errors.
  - `src/features/auth/pages/SignUp.jsx` — triggers `requestEmailOtp()` non-blocking after `signUp` and stores `maskedEmail` + cooldown in `sessionStorage` before navigating to `/verify`.
  - `src/features/auth/pages/CollegeVerification.jsx` — 6-digit OTP default step when `!user.emailVerified` (Google sign-in users are already verified and skip this step), live resend countdown, `429`/`401`/network error mapping, `"Use a verification link instead"` fallback toggle, and `"Wrong account? Sign out"`.
- **Firestore Rules & Tests:**
  - `firestore.rules` — added `match /emailOtps/{uid} { allow read, write: if false; }` above the catch-all deny.
  - `tests/firestore.rules.test.js` — added Section `14. Email OTPs (server-only)` denying client read/write/update/delete.
  - `tests/otp.test.js` (new) — `node:test` unit suite for `api/_lib/otp.js`.
- **Config & Docs:**
  - `.env.example` — added `VITE_API_BASE` and server-only var names (`FIREBASE_SERVICE_ACCOUNT_BASE64`, `OTP_PEPPER`, `BREVO_API_KEY`, `MAIL_FROM_EMAIL`, `MAIL_FROM_NAME`) with no values.
  - `SETUP_CHECKLIST.md` — added Hinglish Section 9 for Brevo sender setup, Base64 service account encoding, random `OTP_PEPPER`, Vercel env vars, and `vercel dev` local testing.

## Environment Variables (Server-Only — Never Prefix with `VITE_`)

- `FIREBASE_SERVICE_ACCOUNT_BASE64` — Base64 of the Firebase service account JSON
- `OTP_PEPPER` — random 32+ byte secret string
- `BREVO_API_KEY` — Brevo v3 API key
- `MAIL_FROM_EMAIL` — verified Brevo single sender email
- `MAIL_FROM_NAME` — display sender name (e.g., `Acadkart`)
- *(Optional client)* `VITE_API_BASE` — base URL for `/api` when running Vite without `vercel dev`

## Deploy Steps

1. Deploy Firestore rules (adds `emailOtps` server-only block + earlier privacy rules):
   ```bash
   firebase deploy --only firestore:rules --project <PROJECT_ID>
   ```
2. Push this repo to GitHub and import/redeploy in **Vercel** (auto-detects Vite + `/api` serverless functions using `vercel.json`).
3. Add all 5 server-only env vars in **Vercel Dashboard → Project Settings → Environment Variables**, then redeploy.
4. For local `/api` testing run `npx vercel dev` (plain `npm run dev` does not execute `/api` handlers).

## Free-Tier Limits (Checked via Web Search)

- **Brevo Free Tier:** `$0/forever`, **300 emails/day** (unused allowance does not roll over), up to 100,000 contacts, includes `"Sent with Brevo"` footer.
- **Vercel Hobby (Free) Tier:** **1,000,000** serverless invocations/month, **4 CPU-hours** active CPU, **360 GB-hours** memory, max `300s` duration, `250 MB` uncompressed bundle size; hard caps (no overages) and **non-commercial personal use only**.

## Verification

- **`node --test project/tests/otp.test.js`:** **PASSED** (`5/5` tests, `0` failed, `4.78ms`).
- **Syntax check (`node --check`):** **PASSED** on all 7 JS files (`firebaseAdmin.js`, `mailer.js`, `otp.js`, `send.js`, `verify.js`, `otp.service.js`, `cn.js`).
- **Palette & forbidden-token grep** (`indigo|slate|gray|amber|emerald|rose|red|violet|white|black|neutral|italic|#3a7bff|dark:|gradient`) across all new & changed OTP files: **0 matches**.
- **`npm run build`:** **PASSED** (`29.30s`, `2028` modules; `otp.service` `1.05 kB` / `0.60 kB` gzip, `CollegeVerification` `23.17 kB` / `6.77 kB` gzip; no `firebase-admin` in client bundle).
- **`npm run test:rules`:** **NOT executed** (`java` is not installed; Java 11+ required for Firestore emulator).
- **ESLint:** repo-wide `npm run lint` remains blocked by pre-existing `eslint.config.js` missing JSX parser config across `.jsx` files.

## Manual End-to-End Checklist (Not Yet Executed — Requires Live Vercel + Brevo + Firebase)

- [ ] Send OTP → email arrives from verified Brevo sender with plum/cream styling
- [ ] Wrong code × 5 locks and deletes `emailOtps/{uid}` (`429`)
- [ ] Expired code (>10 min) returns `"Code expired, request a new one"`
- [ ] Resend cooldown counts down from `60s` and enforces `429` server-side
- [ ] Resending invalidates the previous code
- [ ] Correct code sets `emailVerified = true` on Firebase Auth and `/verify` advances to college ID step
- [ ] **Submit for Verification** succeeds without permission-denied error
- [ ] Google sign-in user skips the OTP step
- [ ] Env vars configured in Vercel (no secrets committed to git)
