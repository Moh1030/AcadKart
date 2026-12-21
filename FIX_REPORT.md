# Verification Permission-Denied Fix Report (`/verify`)

## Diagnosis — Likely Causes

Based on code inspection (**exact live cause is not confirmable without the live Firebase project**):

- **Cause (a) — Deployed rules mismatch / wrong project:** **Not confirmable without the live Firebase project.** You must verify in Firebase Console → Firestore → Rules that the published timestamp matches your latest deploy and that the target `<PROJECT_ID>` equals `VITE_FIREBASE_PROJECT_ID` in `.env` (restart `npm run dev` after any `.env` edit).
- **Cause (b) — Existing `verificationRequests/{uid}` doc causing `setDoc` to run as an `UPDATE`:** **Confirmed code defect.** Previously `submitCollegeId` called `setDoc(doc(db, 'verificationRequests', userId), ...)` unconditionally without reading the doc first, while `firestore.rules` restricted `update` to `isAdmin()` only. Any resubmission on an existing document (e.g., after rejection or duplicate attempt) was guaranteed to fail with `permission-denied`.
- **Cause (c) — Stale `email_verified` ID token claim:** **Confirmed code gap.** Previously `submitCollegeId` did not call `auth.currentUser.reload()` or `getIdToken(true)` before writing to Firestore. If `user.emailVerified` flipped in another tab or session without forcing a token refresh, `request.auth.token.email_verified` stayed `false` in Firestore rules and triggered `permission-denied`.

## Files Changed

- `src/features/auth/services/verification.service.js`
  - Trims and validates `collegeId` (`1–40` chars).
  - Runs `u.reload()`, checks `u.emailVerified`, and calls `u.getIdToken(true)` before reading/uploading/writing.
  - Reads `verificationRequests/{u.uid}` via `getDoc` first:
    - `pending` → throws `"Your verification is already under review"`
    - `approved` → throws coded error (`verification/already-approved`) so the page calls `refreshUser()`
    - `rejected` → uploads photo and resubmits via `updateDoc` with only `{ collegeId, imageUrl, status: 'pending', submittedAt: serverTimestamp() }`
    - missing → uploads photo and creates via `setDoc`
  - Wraps **every** `await` (`reload`, `getIdToken`, `getDoc`, `uploadVerificationImage`, `updateDoc`, `setDoc`) in its own `try/catch`, logging `{ code, message }` to `console.error` and surfacing clean user-facing errors without raw Firebase strings.
- `src/features/auth/pages/CollegeVerification.jsx`
  - Subscribes to `verificationRequests/{uid}`: tracks `wasRejected` and `submittedCollegeId`.
  - When `status === 'rejected'`, shows a plum/cream alert banner (`ShieldAlert` icon): `"Your last submission was rejected. Please upload a clearer photo."` with the form enabled for resubmission.
  - On `permission-denied`, displays `"We couldn't submit your request. Refresh your session and try again."` with a **"Refresh session"** tertiary button calling `refreshUser()`, plus `"If this keeps happening, sign out and sign in again."` Never shows raw Firebase permission strings to users.
  - Added `maxLength={40}` to the College ID input; replaced `text-tertiary-container` (mint icon on cream) with `text-plum`.
- `firestore.rules`
  - Tightened `verificationRequests/{reqId}` `create` (exact keys `['userId','collegeId','imageUrl','status','submittedAt']`, `userId == uid`, `status == 'pending'`, `collegeId` string `1..40`, `imageUrl` string, `submittedAt == request.time`).
  - Allowed owner `update` **only** to resubmit a `'rejected'` request back to `'pending'` affecting only `['collegeId','imageUrl','status','submittedAt']` with `emailVerified()` and `submittedAt == request.time`; admins retain full update/delete.
  - All other collections and the catch-all deny remain unchanged.
- `tests/firestore.rules.test.js`
  - Extended section `10. Verification requests` to cover all 7 required cases:
    1. verified-email owner can create a `'pending'` request
    2. owner with `email_verified=false` is denied
    3. another user cannot create or read someone else's request
    4. owner cannot create with status `'approved'`
    5. owner cannot update a `'pending'` request
    6. owner can resubmit a `'rejected'` request but cannot change `userId`
    7. admin can approve

## Deploy Checklist (Run Against Your Live Firebase Project)

1. Deploy the updated rules:
   ```bash
   firebase deploy --only firestore:rules --project <PROJECT_ID>
   ```
2. Open **Firebase Console → Firestore Database → Rules** and confirm:
   - The **published timestamp** updated.
   - `<PROJECT_ID>` matches `VITE_FIREBASE_PROJECT_ID` in your `.env` (restart `npm run dev` after any `.env` change).
3. Open **Firebase Console → Firestore Database → Data → `verificationRequests`**:
   - Check whether `verificationRequests/<uid>` already exists and inspect its `status`.
   - If a stale/malformed document is blocking submission, an admin can delete it from the console.
4. **Admin approval flow reminder:** When approving a student in the console, set **both**:
   - `verificationRequests/<uid>.status = "approved"`
   - `users/<uid>.verified = true`

## Verification

- **`npm run build`:** PASSED (`6.40s`, `2024` modules; `dist/assets/CollegeVerification-BR-9NByc.js` `11.19 kB`, `dist/assets/verification.service-7CXcoMXx.js` `3.82 kB`).
- **Syntax check (`node --check`):** PASSED on `verification.service.js` and `tests/firestore.rules.test.js`.
- **Palette grep** (`\b(indigo|slate|gray|amber|emerald|rose|red|violet|white|black)\b`) over all 4 changed files: **0 matches**.
- **`npm run test:rules`:** **NOT executed** — `java` is not installed on this machine (Java 11+ is required by the Firebase Firestore Emulator).
- **Live Firebase `/verify` flow:** **NOT tested** — requires deploying `firestore.rules` to the live project and testing with a real signed-in account.
- **ESLint:** `verification.service.js` PASSED with **0 errors, 0 warnings** (`eslint --config project/eslint.config.js`). Repo-wide `npm run lint` remains blocked by pre-existing `eslint.config.js` missing JSX parser config across `.jsx` files.
