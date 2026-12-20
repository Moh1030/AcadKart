# AcadKart Design V2 Report — "Campus Notice Board"

## Phase 0 — Baseline Audit

- **Baseline Git Tag:** `design-v2-baseline`
- **Baseline Build:** `npm run build` PASSED (6.68s, Vite v5.4.8, 2001 modules, CSS `58.05 kB`)
- **Strict color utility / hex grep** (`\b(indigo|slate|gray|amber|emerald|rose|red|violet|purple|orange|yellow|green|blue|teal|cyan|pink|sky|zinc|neutral|stone)-[0-9]+|\b(bg|text|border|ring|from|via|to|fill|stroke)-(white|black)\b|#[0-9a-fA-F]{3,8}\b`): **746 lines across 64 files**
- **Invalid Tailwind classes removed:**
  - `src/features/chat/components/ChatDropdownMenu.jsx` (`hover:bg-gray-55` ×4)
  - `src/features/listings/components/PriceDropBadge.jsx` (`bg-indigo-55`)
  - `src/features/listings/components/ProductDetail/DeleteConfirmModal.jsx` (`text-gray-65`)
  - `src/features/listings/components/ProductDetail/OwnerActionsPanel.jsx` (`hover:!bg-red-55`)
  - `src/features/reports/components/ReportUserModal.jsx` (`focus:border-indigo-65`, `text-gray-505`)

## Per-Phase Status & Commits

| Phase | Commit | Scope | Files Changed | Build |
| --- | --- | --- | --- | --- |
| Phase 0 | `717db0c` | Baseline tag, build check, palette grep audit | 1 | PASSED (6.68s) |
| Phase 1 | `899d98e` | RGB tokens, Google Fonts (`Bricolage Grotesque`, `DM Sans`, `DM Mono`), global notice-board CSS, `ThemeToggle`, paper-grain overlay, dark theme variables | 4 | PASSED (16.82s) |
| Phase 2 | `b647b8a` | Full 3-color palette sweep (`plum` / `mint` / `cream` / dark plum bg `rgb(36 24 57)`), removed gradients/blur/colored shadows/invalid classes, redesigned `ProductCard`, `HomeHero`, `TrustBanner`, `Header`, `BottomNav`, `Footer`, `ToastContext`, `PillNav` | 64 | PASSED (22.07s, CSS dropped to `43.19 kB`) |
| Phase 3 | `63cf880` | 11 non-WebGL React Bits components wired in (zero `ogl`), `prefers-reduced-motion` guarded, below-the-fold lazy-loaded | 22 | PASSED (29.86s) |
| Phase 4 | `b2105c7` | All 10 free-tier features + `firestore.rules` + `firestore.indexes.json` + `firebase.json` | 33 | PASSED (28.11s) |
| Phase 5 | `bf9b945` | `Profile.jsx` `sales` fix, `useDocumentTitle` per route, `aria-label` fixes, `Notifications.jsx` fallback icon map (`rsvp`/`connect`), `ChatHeader.jsx` dark-mode contrast fix, `SearchResults.jsx` textbook filter chips | 5 | PASSED (23.43s, 2022 modules, CSS `45.18 kB`) |

**Total diff from `design-v2-baseline`:** 96 files changed, 3,684 insertions, 1,743 deletions.

## Palette & WCAG AA Verification

| Pair | Ratio | WCAG Status |
| --- | --- | --- |
| `plum` (`#593c8f`) on `cream` (`#faf6ee`) | **7.89:1** | AAA (PASS) |
| `cream` on `plum` | **7.89:1** | AAA (PASS) |
| `plum` on `mint` (`#a8d5ba`) | **5.22:1** | AA (PASS) |
| `cream` on dark bg (`rgb(36 24 57)`) | **15.40:1** | AAA (PASS) |
| `mint` on dark bg (`rgb(36 24 57)`) | **10.19:1** | AAA (PASS) |
| `mint` on `cream` | 1.51:1 | BANNED — **0 occurrences** of `text-mint` |

- Final strict grep over `src/` (excluding CSS comments in `src/styles/index.css`) for `indigo|slate|gray|amber|emerald|rose|red|violet|purple|orange|yellow|green|blue|teal|cyan|pink|sky|zinc|neutral|stone|#[0-9a-fA-F]{3,8}|(bg|text|border|ring|from|via|to|fill|stroke)-(white|black)|backdrop-blur|bg-gradient-`: **0 matches**.
- Fixed contrast defects caught during audit:
  - `bg-fill text-cream` → `bg-fill text-bg` (safe in dark mode where `--fill` is `mint` and `--bg` is dark plum) in `ConversationListItem.jsx`, `MessageBubble.jsx`, `Events.jsx`, `SafetyCenter.jsx`, `AboutUs.jsx`.
  - `bg-mint text-ink` → `bg-mint text-plum` in `TransactionHistory.jsx` (×3).
  - `text-plum` on `bg-bg` → `text-ink/70` in `ChatHeader.jsx`.
  - `btn-secondary !text-red-600` → `btn-danger` in `OwnerActionsPanel.jsx`.
- Phase 1–2 logic check (`git diff design-v2-baseline -- src ':!src/components/ui/ThemeToggle.jsx'`): only 1 line (`+import { useEffect, useRef } from 'react';` in `PillNav.jsx` where `useState` was removed). Zero new logic added in Phases 1–2.

## React Bits Components Installed (No WebGL / No `ogl`)

All live in `src/components/reactbits/<Name>/<Name>.jsx` and degrade safely under `prefers-reduced-motion`:

1. `PillNav` — `NavLinks.jsx` (desktop primary nav: Home / Events / Requests, plum base, cream active pill, mint hover ripple with plum text)
2. `BlurText` — `HomeHero.jsx` (hero headline single word-by-word entrance)
3. `CountUp` — `HomeHero.jsx` (real active listings counter)
4. `Stack` — `HomeHero.jsx` (swipeable stack of 4 newest listings, hidden `< 768px`, static fallback if `< 2`)
5. `CircularText` — `HomeHero.jsx` (`"VERIFIED STUDENTS • CAMPUS ONLY •"` badge in plum on mint)
6. `ScrollVelocity` — `CategoryChips.jsx` (lazy-loaded horizontal category marquee, pauses on hover, mint 4-point star separators)
7. `SpotlightCard` — `TrustBanner.jsx` (lazy-loaded, mint spotlight at `0.35` alpha inside card bounds)
8. `Magnet` — `Header.jsx` (`Post Ad` button) and `HomeHero.jsx` (`Post an Ad` CTA), desktop only
9. `ClickSpark` — `ProductCard.jsx` and `ProductInfo.jsx` (wishlist heart toggle, spark color = `rgb(var(--fill))`)
10. `AnimatedList` — `NotificationBell.jsx` dropdown and `ConversationList.jsx`
11. `ScrollReveal` — `AboutUs.jsx`, `SafetyCenter.jsx`, `CommunityRules.jsx` (lazy-loaded)

## Phase 4 Features Implemented

1. **My Campus Filter:** `sellerCollege` stored on new listings in `usePostAdForm.js`; `subscribeToCampusListings` query (`sellerCollege == college`, `orderBy('createdAt','desc')`, `limit(60)`); segmented `My Campus / All India` toggle on `Home.jsx` and `SearchResults.jsx` (defaults to My Campus when `user.college` is set, graceful fallback to All India if composite index isn't deployed yet).
2. **Make an Offer:** `MakeOfferModal.jsx` (validates `0 < amount < listing.price`), `sendOfferMessageDoc` + `respondToOfferDoc` in `chat.service.js`, ticket-style offer bubbles in `MessageBubble.jsx` with seller-only `Accept / Decline` buttons, wired in both `ProductDetail.jsx` and `Chat.jsx`.
3. **Safe Meetup Spots:** optional `meetupSpot` select (`Library entrance`, `Main gate`, `Canteen`, `Admin block`, `Other` + max 40-char custom input) on `PostAd.jsx`; displayed on `ProductInfo.jsx` with `"Meet in public, daytime"` link to `/safety`.
4. **Textbook Fields:** optional `branch` & `semester` selects shown on `PostAd.jsx` when `category === 'Textbooks'`, displayed as chips on `ProductInfo.jsx`, and filterable on `SearchResults.jsx` when Textbooks is selected.
5. **Working Share & Flag Icon:** `ProductInfo.jsx` Share button uses `navigator.share` with clipboard fallback + mint toast; `ProductDetail.jsx` report button uses `Flag` icon.
6. **Recently Viewed:** `src/utils/recentlyViewed.js` (per-user localStorage inside try/catch, max 12 IDs); recorded on `ProductDetail.jsx`; displayed on `Home.jsx` below the category marquee (hidden when empty).
7. **Wishlist Price-Drop Tag:** `WishlistContext.jsx` stores `{ id, priceAtSave }` objects (silently migrating legacy string arrays); `Wishlist.jsx` displays a plum `"Dropped ₹X since you saved"` badge when current price is lower.
8. **Command Palette:** `CommandPalette.jsx` opens via `Ctrl/Cmd+K` or mobile header Search button; searches context listings + quick links (`Post an Ad`, `Open Chat`, `My Wishlist`, `Campus Events`, `Item Requests`, `Toggle Theme`); keyboard navigable, focus-trapped, closes on `Esc`.
9. **Dark Mode:** `ThemeToggle.jsx` persists in `localStorage` inside try/catch, respects `prefers-color-scheme` on first load, and is placed in both `ProfileMenu.jsx` and `Footer.jsx`. Early inline `<script>` in `index.html` prevents FOUC.
10. **Empty States:** `EmptyIllustration.jsx` inline SVG line art (plum + mint only, zero gradients/blobs) used across `Home.jsx`, `SearchResults.jsx`, `ConversationList.jsx`, `Wishlist.jsx`, `Notifications.jsx`, and `Events.jsx`.

## Firestore Rules & Indexes Changed

- **`firestore.rules`:**
  - `conversations/{convId}/messages/{msgId}` `allow create`: allows optional `type == 'offer'` with numeric `amount > 0`.
  - `conversations/{convId}/messages/{msgId}` `allow update`: allows receiver to update only `seen` (`true`) OR (when `resource.data.type == 'offer'`) only `offerStatus` (`'accepted'` or `'declined'`).
  - Catch-all deny (`match /{document=**} { allow read, write: if false; }`) preserved unchanged.
- **`firestore.indexes.json`** (new) & **`firebase.json`** (updated to reference it):
  - Composite index on `listings`: `sellerCollege ASC`, `createdAt DESC`.

Deploy with:
```bash
firebase deploy --only firestore:rules,firestore:indexes
```

## Verification & Known Limitations

- **Verified:**
  - `npm run build` passed after every single phase (final build: 2022 modules, 0 errors, `dist/assets/index-C29YpnbC.css` 45.18 kB).
  - Final palette grep over `src/` returned **0 matches**.
  - Mathematical WCAG contrast ratios computed for all 5 allowed pairs (all ≥ 5.22:1).
  - Static icon-only button audit identified and fixed missing `aria-label` on `ChatHeader.jsx` back & options buttons, `Profile.jsx` edit button, and `SearchResults.jsx` close-filters button.
- **Known Limitations (not tested or out of scope):**
  - `npm run lint` failed due to a **pre-existing** `eslint.config.js` issue lacking JSX parser options (`Parsing error: Unexpected token <` on `.jsx` files across the entire repo); ESLint config was not modified in this task.
  - Manual visual walkthrough in a live browser at `375px`, `768px`, and `1280px` in light and dark modes was **not executed** in this session; please run `npm run dev` locally to visually inspect routes after deploying the Firestore rules and composite index.
  - Firestore emulator rules tests (`npm run test:rules`) were not executed in this session.
  - `jsrepo` was not invoked to pull remote React Bits templates because local clean implementations matching the JS + Tailwind + `prefers-reduced-motion` spec were written directly into `src/components/reactbits/<Name>/<Name>.jsx`.
  - Pre-existing Vite chunk warning remains (`firebase-vendor` > 600 kB minified).
