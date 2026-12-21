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


---

# Product Detail Page Redesign — "Museum Placard" (`/listing/:id`)

## Scope & Commits

- **`product-1` (`3f123bf`)** — `Layout.jsx`, `BottomNav.jsx`, `DetailNavigation.jsx`, `useProductDetail.js`:
  - Hides global `BottomNav` and removes `pb-20` on `/listing/*`.
  - Replaced `DetailNavigation` with a compact Geist Mono breadcrumb (`home / category / title…`) + mobile 44px back icon button.
  - `useProductDetail.js`: redirects guests to `/login?redirectTo=/listing/<id>`, guards `handleChat` and `handleMakeOffer` behind `user.verified === true` (toast `"Verify your college ID to chat"` + navigate to `/verify`), preserves double-click `starting` guard, removes stock Unsplash fallback image, computes `distance` only when both user and listing have finite coordinates, keeps seller `rating`/`ratingCount` strictly optional (no hardcoded defaults), and aligns mark-sold toast copy for rent listings.
- **`product-2` (`1bc6ce5`)** — `ImageGallery.jsx`:
  - Framed print (`1px plum` border, `rounded-[18px]`, `mint/35` mat, `mint` backing with `1px plum/25`, `aspect-square` mobile / `aspect-[4/5]` desktop capped to fit inside `calc(100svh - var(--header-h) - 6.75rem)`).
  - Auto-switches `object-cover` → `object-contain` when image natural aspect ratio is outside `0.7–1.4`. Safe mint/plum category icon + title fallback on missing or errored images (no `mix-blend-mode`, no black tile).
  - Counter (`01 / 05`), `36px` circle prev/next buttons (`2+` photos), keyboard `ArrowLeft`/`ArrowRight`, responsive thumbnails (`64px` vertical left strip `>=1280px`, horizontal scroll-snap below), `getOptimizedImageUrl` with `srcSet` (`600/900/1200`) + `sizes`, eager + `fetchpriority="high"` on first image, next-image preloading.
  - Hover `2x` pointer-follow zoom (`hover: hover` only, respects reduced motion), mobile swipeable scroll-snap strip, rotated `-8°` `SOLD` / `RENTED OUT` stamp with `grayscale-[0.6] opacity-80`.
  - Accessible fullscreen Lightbox (`bg-plum/[0.94]`, mint mat, counter, cream close icon, focus trap, body scroll lock, focus restoration, `ArrowLeft`/`ArrowRight`/`Esc`, `touch-action: pinch-zoom`), notifies parent via `onLightboxChange` so the mobile sticky bar hides.
- **`product-3` (`5c6885f`)** — `ProductInfo.jsx`, `SellerInfoCard.jsx`, `BuyerActionsPanel.jsx`, `OwnerActionsPanel.jsx`, `MobileStickyBar.jsx`:
  - `ProductInfo.jsx`: hairline-separated placard (`NO. <6 chars> · <CATEGORY>`, Share/Heart 44px circles with `ClickSpark`), title (max 3 lines), price row (+ struck `originalPrice` and plum `"Price dropped ₹X"` pill; rent chip + refundable deposit strictly when `listingType === 'rent'`), animated 5-segment Condition meter (respects reduced motion), 2-col hairline spec sheet (Category, Type, Posted with exact date `title`, deduped `area, city` Pickup area — never coordinates, Distance when known, Views, Branch/Semester only for Textbooks), collapsible 6-line Description, and `mint/25` Meetup + Safety box linking `/safety`.
  - `SellerInfoCard.jsx`: compact hairline row (not a card) linking `/profile/:sellerId`; public fields only (avatar with initial fallback, name + `BadgeCheck`, mono college, rating only when present with `ratingCount > 0`, else mint `"New seller"` chip; no private fields or seller distance).
  - `BuyerActionsPanel.jsx`: `PremiumButton` `"Chat with seller"` / `"Chat to rent"` + secondary `"Make an offer"`, calm sold state linking similar category items.
  - `OwnerActionsPanel.jsx`: quiet bordered `"Manage your listing"` panel with views count and hairline rows (Edit, Mark as sold/rented out or Relist, Delete opening solid plum confirmation modal).
  - `MobileStickyBar.jsx`: fixed `<1024px` bottom bar (`cream`, `1px plum/15` top border, safe-area inset) hidden while lightbox is open.
- **`product-4` (`24202a9`)** — `ProductDetailSkeleton.jsx`, `SimilarItems.jsx`, `ProductDetail.jsx`:
  - Mirroring skeleton (`frame + 3 thumbnails; catalogue line, title, price, 5-segment meter, 4 spec rows`).
  - `SimilarItems.jsx`: reusable horizontal scroll-snap row (`15rem` wide `ProductCard`s, `12px` gap, `no-scrollbar`, desktop prev/next arrows, no auto-scroll).
  - `ProductDetail.jsx`: sticky gallery column (`lg:sticky`), distinguishes **not found** (line-art empty-frame SVG) vs **failed to load** (`Try again` button) by calling `fetchListingById(id)` when absent from context, dynamic document title (`"<title> · <price> · <brand.name>"`) + meta description (first 150 chars), `"More from this seller"` (via `fetchListingsBySeller`, active only, max 6) and deduped `"Similar items"` (category or type fallback, active/missing status, max 6), mobile complementary `"Make an offer"` / sold message, and quiet `"Report this listing"` link with `Flag` icon.

*Note: Pre-existing uncommitted edits in `HomeHero.jsx`, `ProductOrbit.jsx`, and `ProductCard.jsx` were left untouched and excluded from all `product-N:` commits.*

## Verification

- **`npm --prefix project run build`:** **PASSED** after every step (`product-1` `23.41s`, `product-2` `5.95s`, `product-3` `5.91s`, `product-4` `5.87s`).
- **Palette & style grep** (`\b(indigo|slate|gray|amber|emerald|rose|red|yellow|violet|blue|white|black)\b|#000|#fff|mix-blend|italic|gradient|blur`) over all changed files: **0 matches**.
- **ESLint (`.js` hook files):** `useProductDetail.js` and `useReportListing.js` — **0 errors, 1 pre-existing warning** (`useProductDetail.js:40` `react-hooks/exhaustive-deps`). Full `npm run lint` remains blocked by pre-existing missing JSX parser config in `eslint.config.js`.
- **Not visually verified:** Live browser screenshots/interactions at desktop and mobile viewports (sticky gallery fit at `1366x768`, hover zoom, mobile scroll-snap swipe, lightbox focus trap, `MobileStickyBar` hiding, and Firestore-backed error/retry states) were **not executed** because Chrome remote debugging (`DevToolsActivePort`) is unavailable in this environment.
