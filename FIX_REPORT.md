# AcadKart Bug-Fix Pass Report (Floating Layers, College Autocomplete, Auth Bootstrap & `/verify`)

## Root Causes Found

1. **College list bleeding through the SignUp form:**
   - `SignUp.jsx` styled the autocomplete dropdown with `bg-surface`, which Tailwind remapped to `rgb(var(--mint) / 0.25)` (75% transparent), making form inputs behind it bleed through.
   - Browser autofill painted email inputs light blue because no `:-webkit-autofill` override existed.
2. **Stray numbers & weak college autocomplete (`colleges.js` + `SignUp.jsx`):**
   - Dataset entries contained trailing numeric codes (e.g., `"Army Institute of Management 136"`).
   - Search only did unranked substring matching without acronym ranking, deduplication, debounce, race-condition guard, or keyboard accessibility.
3. **`/verify` stuck on `"Loading..."` & left-aligned layout:**
   - `AuthContext.jsx` used a stale closure (`loading && setLoading(false)`) and swallowed Firestore read/create errors in `catch`, leaving `user` as `null` forever on profile errors.
   - `CollegeVerification.jsx` had no top bar, left-aligned its container, showed a pale `text-outline` `"Loading..."` placeholder, and didn't redirect signed-out visitors to `/login?redirectTo=%2Fverify`.
4. **`"Submit for Verification"` `permission-denied`:**
   - **Cannot confirm the live Firebase cause without the live project.** Safety nets are in place for all 3 branches:
     - **(a)** Checks `tokenEmailVerified` claim right after `getIdToken(true)`; if false, throws `auth/token-email-unverified` and returns user to the email step.
     - **(b)** Reads `verificationRequests/{uid}` first: handles `'pending'`, `'approved'`, `'rejected'` (`updateDoc` resubmit), or missing (`setDoc` create).
     - **(c)** Added `npm run rules:deploy` (`firebase deploy --only firestore:rules`) and a **DEV-only** collapsible diagnostics panel (`collectVerificationDiagnostics`, tree-shaken from production) reporting `projectId`, `uid`, `clientEmailVerified`, `tokenEmailVerified`, `signInProvider`, `existingRequest`, `failedOperation`, and `errorCode`.

## Files Changed

- **Step 1 (`d4660ad`) — Opaque floating layers, z-index tokens & autofill:**
  - `src/styles/index.css` — added `--popover: var(--cream)`, `--z-header: 40`, `--z-dropdown: 50`, `--z-modal: 60`, `--z-toast: 70`, `.surface-floating` (solid cream, `1px plum/25`, `14px` radius, soft plum shadow on floating layers only), and opaque `:-webkit-autofill` override (`color-mix` of `mint 30%` + `cream`).
  - Updated to `.surface-floating` / standardized z-index / `bg-plum/40` backdrops (no blur): `Header.jsx`, `LocationBadge.jsx`, `ProfileMenu.jsx`, `NotificationBell.jsx`, `ExpandableSearch.jsx`, `FilterDrawer.jsx`, `ListingToolbar.jsx`, `Modal.jsx`, `CommandPalette.jsx`, `ChatDropdownMenu.jsx`, `ToastContext.jsx` (info toast now solid `bg-cream`).
- **Step 2 (`7b4279b`) — College dataset cleaner & autocomplete:**
  - `src/utils/colleges.js` — strips trailing standalone numbers (`/\s+\d{1,6}$/`), collapses whitespace (keeps `rawName` internally), builds acronyms ignoring `of/and/the/for/&`, ranks exact acronym → prefix → word prefix → substring, deduplicates, limits to `8`.
  - `src/features/auth/pages/SignUp.jsx` — opaque `.surface-floating` listbox, `120ms` debounce, out-of-order request guard, `44px` rows, mint match highlight, keyboard navigation (`ArrowUp`/`ArrowDown`/`Enter`/`Escape`/`Tab`), ARIA `combobox`/`listbox`/`option`, focus advances to College ID field on selection, `"I can't find my college — use what I typed"` fallback row.
- **Step 3 & Step 4 (this commit) — Auth bootstrap, `/verify` layout/loader & diagnostics:**
  - `src/components/ui/BrandedLoader.jsx` (new) — shared branded loader with plum spinner and readable `text-plum` label; wired into `routes.jsx` (removed duplicate local helper) and `CollegeVerification.jsx`; updated `Notifications.jsx` and `TransactionHistory.jsx` loading text from pale `text-outline`/`text-plum/50` to `text-plum`.
  - `src/contexts/AuthContext.jsx` — always sets a minimal usable fallback `user` (`profileIncomplete: true`) when Firestore read/create fails for a signed-in user, exposes `authError` + `retryAuth()`, logs Firestore error codes via `console.error`, calls `setLoading(false)` in `finally`.
  - `src/features/auth/services/verification.service.js` — attaches `failedOperation` + `code` to every thrown error, verifies `tokenEmailVerified` claim after force refresh, exports DEV-only `collectVerificationDiagnostics()`.
  - `src/features/auth/pages/CollegeVerification.jsx` — slim top bar (logo left, Sign out right), centered fluid column (`clamp(34rem, 52vw, 64rem)`), redirects guests to `/login?redirectTo=%2Fverify`, calm plum recovery banner (`Try again` / `Sign out`) on `authError`/`profileIncomplete`, single inline error banner (no duplicate toast), **Refresh session** + **Sign out and sign in again** buttons, and DEV-only collapsible diagnostics `<details>`.
  - `package.json` — added `"rules:deploy": "firebase deploy --only firestore:rules"`.

## Deploy & Verify Firestore Rules (Manual Steps)

```bash
npm run rules:deploy -- --project <PROJECT_ID>
# or including composite indexes for My Campus & Testimonials:
firebase deploy --only firestore:rules,firestore:indexes --project <PROJECT_ID>
```

1. Open **Firebase Console → Firestore Database → Rules** and confirm the published timestamp updated.
2. Compare the `verificationRequests` block against `firestore.rules` in this repo and confirm `<PROJECT_ID>` matches `projectId` shown in the DEV diagnostics panel (and `VITE_FIREBASE_PROJECT_ID` in `.env`).
3. Use the **Rules Playground**: simulate `create` on `/verificationRequests/<uid>` as authenticated with `token.email_verified = true` and payload `{ userId, collegeId, imageUrl, status: 'pending', submittedAt: request.time }`.

## Verification

- **`npm run build`:** **PASSED** (`5.97s`, `2034` modules; Step 1 `d4660ad` `23.11s`, Step 2 `7b4279b` `21.12s`).
- **DEV diagnostics tree-shake:** **PASSED** — `0` matches for `DEV verification diagnostics` or `tokenEmailVerified` in `dist/assets/*.js`.
- **College cleaner check (Node ESM):**
  - `'Army Institute of Management 136'` → `'Army Institute of Management'`
  - `'Calcutta Institute of Engineering and Management 165'` → `'Calcutta Institute of Engineering and Management'`
  - `buildCollegeAcronym('Institute of Engineering & Management 123')` → `'IEM'`
  - `buildCollegeAcronym('Malaviya National Institute of Technology')` → `'MNIT'`
- **Palette grep** (`indigo|slate|gray|amber|emerald|rose|red|violet|blue|white|black|italic|#000|#fff`) over changed files: **0 actual violations** (only 2 CSS comments).
- **ESLint:** `colleges.js` and `verification.service.js` passed (**0 errors, 0 warnings**). Repo-wide `npm run lint` remains blocked by pre-existing `eslint.config.js` missing JSX parser config across `.jsx` files.
- **Not visually verified / live Firebase not tested:** Live browser screenshots at `390px` and `1280px` (autofill tint, opaque dropdown overlap, keyboard nav, `/verify` redirect/recovery) and real `permission-denied` reproduction against Firebase were **not executed** because Chrome remote debugging (`DevToolsActivePort`) is unavailable and this environment has no live Firebase deployment access.
