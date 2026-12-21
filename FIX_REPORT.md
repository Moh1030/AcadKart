# AcadKart Privacy Pass Report

## What Leaked Before (Audit Summary)

1. **`ChatHeader.jsx`:** Hardcoded `<p>Active now</p>` presence text for every user. (No other presence text like `online`, `last seen`, or `typing` existed anywhere else in `src/`.)
2. **`Profile.jsx` on other-user profiles (`/profile/:id`):**
   - Rendered `profileUser.email`, `profileUser.phone`, `profileUser.location?.label`, and exact join date (`formatDate`) unconditionally for other users.
   - Did not clear `profileUser` or `fetchedListings` when navigating between profiles (risk of stale own-user data flash).
   - Logged-out visits to `/profile/:id` were allowed to query `users/{uid}` directly (rules had `allow get: if true`).
   - Missing active/sold counts, `Active`/`Sold` tabs for other users, and **Report user** button.
   - Own profile didn't display `fullName`, `collegeIdNo`, `referralCode`, or `"Only you can see this"` lock labels.
   - `sales` derived from `transactions` instead of sold listings.
3. **`auth.service.js` & `firestore.rules` (Data Minimization):**
   - `fullName` and `location` (potentially exact GPS `lat`/`lng`) lived on the **public** `users/{uid}` document instead of `users/{uid}/private/info`.
   - `updateUserProfile` sent every update straight to `users/{uid}` without splitting public vs private keys.
   - `users/{uid}` rules used a denylist instead of an explicit allowlist and allowed `get` for unauthenticated visitors.
4. **Listings & Seller Cards:**
   - `usePostAdForm.js` stored unrounded listing pickup coordinates (`lat`/`lng`).
   - `useProductDetail.js` hardcoded `ratingCount: 5` instead of reading `sellerRatingCount` and omitted `college`.
5. **Migration Script:**
   - `scripts/migratePrivate.js` used CommonJS `require()` inside a `"type": "module"` repo and only covered 4 keys (missing `fullName`, `location`, and unknown public key cleanup).
6. **Verified Clean (No Changes Needed):**
   - `chat.service.js` conversations store only `buyerName`, `buyerAvatar`, `sellerName`, `sellerAvatar`.
   - `reports`, `notifications`, and `useDocumentTitle.js` do not copy or leak private user fields or profile names.
   - No `console.log` of user objects found in `src/`.

## Files Changed

- `src/features/chat/components/ChatHeader.jsx` (`f68a48e`) — removed hardcoded `"Active now"` text; name + verified badge remain vertically centered.
- `src/utils/format.js` (`e231d47`) — added `formatMonthYear(ts)` for `"Member since Month YYYY"`.
- `src/features/profile/pages/Profile.jsx` (`e231d47`) — enforces strict `toSafePublicProfile` allowlist (`id`, `name`, `avatarUrl`, `verified`, `college`, `rating`, `ratingCount`, `joinedAt`), redirects guests to `/login?redirectTo=...`, clears stale state on profile switch, derives `sales` from sold listings, shows `Active`/`Sold` tabs + counts + `ReportUserModal` on other-user views, and labels every private own-profile field with `Lock` + `"Only you can see this"`.
- `src/features/listings/hooks/useProductDetail.js` & `src/features/listings/components/ProductDetail/SellerInfoCard.jsx` (`e231d47`) — removed hardcoded `ratingCount: 5`, added `college`, kept distance strictly as pickup area distance.
- `src/features/auth/services/auth.service.js` — extended `PRIVATE_KEYS` to `['email','phone','collegeIdNo','referralCode','fullName','location']`; `createUserDoc` and `updateUserProfile` both strictly route public allowlist keys to `users/{uid}` and private keys to `users/{uid}/private/info` (`{ merge: true }`).
- `firestore.rules` — updated `users/{userId}`: `allow get: if isSignedIn()`, `allow list: if false`, strict allowlist `create` (`['id','name','college','avatarUrl','joinedAt','bio']`) and owner `update` (`['name','college','avatarUrl','bio']`), and expanded `private/info` allowed keys to all 6 private fields. All other collections and catch-all deny untouched.
- `scripts/migratePrivate.cjs` (renamed from `scripts/migratePrivate.js`) & `SETUP_CHECKLIST.md` — CommonJS migration script covering all 6 private keys + deleting non-allowlisted public keys; dry-run by default, `--apply` to write; notes `npm i -D firebase-admin`.
- `src/features/listings/hooks/usePostAdForm.js` — rounds `location.lat` / `location.lng` to 3 decimals (`~110 m`) on create and edit; stores `sellerRatingCount`. *(Tradeoff: approximate pickup area is used for distance calculation; exact meetup spot is agreed in chat.)*
- `tests/firestore.rules.test.js` — updated Sections `1`, `2`, and `3` to cover all 6 required privacy cases (signed-out `get` denied, signed-in public `get` allowed / `private/info` denied, private/unknown keys rejected on public doc, all 6 keys allowed on own `private/info`, cross-user `private/info` write/read denied, owner cannot mutate `verified`/`rating`/`ratingCount`/`id`).

## Rules Diff Summary (`users`)

- `allow get: if true;` → `allow get: if isSignedIn();`
- `create` denylist → `hasOnly(['id', 'name', 'college', 'avatarUrl', 'joinedAt', 'bio'])`
- `update` denylist → `diff(resource.data).affectedKeys().hasOnly(['name', 'college', 'avatarUrl', 'bio'])` (or `isAdmin()`)
- `private/info` keys: added `'fullName'` and `'location'`

## Deploy & Migration Commands (Run Manually)

```bash
# 1. Deploy updated Firestore rules
firebase deploy --only firestore:rules --project <PROJECT_ID>

# 2. Install firebase-admin (once) for the migration script
npm i -D firebase-admin

# 3. Dry-run migration (prints fields to move & unknown keys to delete; NO writes)
GOOGLE_APPLICATION_CREDENTIALS=path/to/service-account.json node scripts/migratePrivate.cjs

# 4. Execute migration after reviewing dry-run output
GOOGLE_APPLICATION_CREDENTIALS=path/to/service-account.json node scripts/migratePrivate.cjs --apply
```

## Verification

- **`npm run build`:** PASSED (`16.80s`, `2024` modules; Step 1 `f68a48e` passed in `24.87s`; Step 2 `e231d47` passed in `16.60s`).
- **Palette & italic grep** (`indigo|slate|gray|amber|emerald|rose|red|violet|white|black|italic`) over all 7 changed `src/` files: **0 matches**.
- **Presence grep** (`active now|online|last seen|typing`) over `src/`: **0 actual presence strings** (only `"Prototyping"` in `Careers.jsx`).
- **Syntax / ESLint:** `node --check` passed on `auth.service.js`, `migratePrivate.cjs`, and `firestore.rules.test.js`. ESLint passed (`0` errors, `0` warnings) on `auth.service.js` and `format.js`. Repo-wide `npm run lint` remains blocked by pre-existing `eslint.config.js` missing JSX parser config across `.jsx` files.
- **`npm run test:rules`:** **NOT executed** — `java` is not installed on this machine (Java 11+ is required by the Firebase Firestore Emulator).
- **Two-account live manual verification:** **NOT executed** in this session (DevTools/Firestore network inspection with Account A viewing Account B's profile, logged-out `/profile/:id` redirect, and live own-profile edit split require running against Firebase or emulators).
