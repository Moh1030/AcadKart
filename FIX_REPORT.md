# AcadKart Minimal Redesign & Fix Report

## Root Causes Diagnosed & Fixed

1. **Flush viewport edges / missing gutters:** Earlier `.page-container` used `width: min(100% - 2 * var(--gutter), var(--page-max))`, which Tailwind `w-full` classes on the same element overrode. Replaced with padding-based `.page-container` (`box-sizing: border-box; width: 100%; max-width: var(--page-max); margin-inline: auto; padding-inline: var(--gutter);`) with `--gutter: clamp(1rem, 4vw, 4rem)` and `--page-max: 1600px`.
2. **Hero black square / black "M":** `HomeHero.jsx` applied `mix-blend-multiply` on listing images over mint. Removed all `mix-blend-*` rules and introduced `src/components/ui/ListingImage.jsx` (solid mint backing, `object-cover`, category lucide icon + plum title fallback on missing/failed URLs).
3. **Oversized colliding hero headline:** Reset hero `h1` to **Geist** `600`, `clamp(2.5rem, 5.4vw, 5.25rem)`, `line-height: 1.04`, `letter-spacing: -0.04em`.
4. **Old listing ticker label:** Updated `formatTimeAgo` (`src/utils/format.js`) to relative time (`2m`, `3h`, `5d`) up to 30 days and added `isRecentlyListed(ts)` (`< 48h`), plus `formatListingPrice(listing)` for rent items. The hero ticker itself was removed in favor of the calm 2-row bento.
5. **Unreadable PillNav active state:** Removed `PillNav` from the header and replaced with minimal Geist `500` nav links (`Buy ▾ · Rent · Events · Requests`) with a sliding `2px` plum `layoutId` underline.
6. **Duplicate location label (`"Hazaribagh, Hazaribagh"`):** `labelFromAddress` in `LocationBadge.jsx` deduplicates parts case-insensitively and renders a compact pill (`max-w-[16ch]`).
7. **Header search pushing auth off-screen:** Replaced with `ExpandableSearch.jsx` (40px circular icon button collapsing nav links and location chip smoothly while expanded, `/` shortcut, suggestions panel with recent searches, category chips, and up to 5 `AnimatedList` live matches).

## Key Files Changed

- **Brand constant:** `src/config/brand.js` (new), `index.html`, `src/hooks/useDocumentTitle.js`, `src/components/layout/Header/Logo.jsx`, `src/components/layout/Footer.jsx`, `src/features/auth/pages/Login.jsx`, `src/features/auth/pages/SignUp.jsx`, `src/features/auth/pages/CollegeVerification.jsx`, `src/features/listings/components/ProductDetail/DeleteConfirmModal.jsx`, `src/features/listings/components/ProductDetail/ProductInfo.jsx`.
- **Design system & tokens:** `index.html` (**Geist**, **Geist Mono**, **Manrope 800** for wordmark only), `tailwind.config.js`, `src/styles/index.css` (`1px plum/20` hairlines, `mint/25` cards, no hard shadows, no paper grain, no pin dots, no notches, no perforations, no tilts, `44px`/`36px` buttons), `src/components/ui/PremiumButton.jsx`, `src/components/ui/ListingImage.jsx` (new), `src/utils/format.js`.
- **Header & navigation:** `src/components/layout/Header/Header.jsx` (hide on scroll down > 80px, reveal on scroll up, `Buy ▾` mega-dropdown, mobile full-height sheet), `src/components/layout/Header/LocationBadge.jsx`, `src/features/listings/components/Header/ExpandableSearch.jsx` (new).
- **Landing sections:** `src/features/listings/pages/Home.jsx`, `src/features/listings/components/Home/HomeHero.jsx` (calm 2-column + 2-row bento), `src/features/listings/components/Home/BuySellRentExplainer.jsx` (new), `src/features/listings/components/Home/AisleList.jsx` (new, shared between `Buy ▾` mega-menu and landing), `src/features/listings/components/Home/TrustBanner.jsx` (3 `SpotlightCard` tiles), `src/features/listings/components/Home/ClosingCTA.jsx`.
- **Rent support:** `src/features/listings/hooks/usePostAdForm.js`, `src/features/listings/pages/PostAd.jsx` (`Sell | Rent out` control, `rentPeriod`, `deposit`), `src/features/listings/components/ProductCard.jsx` (`For rent` tag, `Rented out` stamp), `src/features/listings/components/ListingStatusBadge.jsx`, `src/features/listings/components/ProductDetail/ImageGallery.jsx`, `src/features/listings/components/ProductDetail/ProductInfo.jsx`, `src/features/listings/components/ProductDetail/BuyerActionsPanel.jsx` (`Chat to rent`), `firestore.rules`, `tests/firestore.rules.test.js`.
- **Shared sort & filter system:** `src/features/listings/hooks/useListingFilters.js` (new), `src/features/listings/components/Toolbar/ListingToolbar.jsx` (new), `src/features/listings/components/Toolbar/FilterDrawer.jsx` (new), `src/features/listings/components/Toolbar/ActiveFilters.jsx` (new), `src/features/listings/pages/SearchResults.jsx`.

## Firestore Rules Change

Updated `listings` `allow create` and owner `allow update` in `firestore.rules` to validate optional rent fields when present:
- `listingType in ['sale', 'rent']`
- `rentPeriod in ['day', 'week', 'month']`
- `deposit is number && deposit >= 0`

Catch-all deny (`match /{document=**} { allow read, write: if false; }`) preserved unchanged. Added Test 13 (4 rent test cases) to `tests/firestore.rules.test.js`.

Deploy with:
```bash
firebase deploy --only firestore:rules
```
*(If deploying the earlier Phase 4 composite index too: `firebase deploy --only firestore:rules,firestore:indexes`.)*

## Verification Results

- **`npm run build`:** PASSED (20.48s, 2020 modules). Entry JS dropped from `125.56 kB` → **`66.84 kB`** (`Home` `26.93 kB` → **`15.63 kB`**, `ProductCard` `5.27 kB` → **`3.69 kB`**, `index.css` `49.16 kB` → **`47.42 kB`**).
- **Palette / blur / gradient / mix-blend grep:** **0 matches** across `src/` (excluding CSS comments in `src/styles/index.css`).
- **`italic` / `font-style: italic` grep:** **0 matches** across `src/` (only `not-italic` / comments remain).

## Not Verified in This Session

- **Browser screenshots (`1920`, `1440`, `1280`, `1024`, `768`, `390px`) & live DOM overflow checks** were **not executed** because Chrome remote debugging (`DevToolsActivePort`) is unavailable in this environment. The Vite dev server is running live at `http://localhost:5174/` for direct inspection.
- **`npm run lint`** still fails due to the pre-existing `eslint.config.js` missing JSX parser config across the repo (not modified).
- **`tests/firestore.rules.test.js`** (including Test 13 rent cases) was **not executed** in this session.
- **Note on `index.html`:** `<title>` and `<meta name="description">` were manually edited to match `src/config/brand.js` (runtime titles on all routes read directly from `BRAND.name` and `BRAND.tagline`).
- **Remaining static strings:** Prose references inside static info pages (`AboutUs`, `Careers`, `CommunityRules`, `HelpCenter`, `SafetyCenter`, `Events`) and `AuthContext` fallback display names still contain literal `Acadkart` strings.
- **Unused React Bits files left on disk** (not imported on any active route): `PillNav`, `Stack`, `CircularText`, `ScrollVelocity`, `FlowingMenu`, `RotatingText`, `ShinyText`, `BrowseAisle`.
