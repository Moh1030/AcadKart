# AcadKart Open-Book Hero Report

## Files Changed

- `src/features/listings/components/Home/listingBook.config.js` (new) — timing and capacity constants.
- `src/features/listings/hooks/useBookRotation.js` (new) — rotation state, image decode preloading (`1.5s` timeout), next-two background preload, `IntersectionObserver` (`threshold: 0.3`), `visibilitychange`, hover/focus/manual Pause, forward/reverse turning, reduced-motion mode (`5s` crossfade).
- `src/features/listings/components/Home/ListingBook.jsx` (new) — CSS 3D open book (`3:2` spread `>=640px`, `3:4` single portrait page `<640px`), `container-type: inline-size` with `cqw` typography, plum cover + 3 offset hairline page edges, 6px plum spine w/ 1px mint highlight, 4-layer forward & reverse page turn (`rotateY 0 → -180deg` / `0 → 180deg`), flat plum curl opacity overlay (`0 → 0.1 → 0`), controls (`01 / 08`, prev, next, Pause/Play), invisible outer-edge tap hit areas, touch swipe (`>40px`), `ArrowLeft`/`ArrowRight`, `aria-live="polite"` on manual nav only, `0` / `1` listing edge states, `ClickSpark` wishlist heart, quiet Rent/Sell links below.
- `src/components/ui/ListingImage.jsx` — added optional `eager` prop (`loading="eager"` + `fetchPriority="high"` for first spread) and reset `failed` state on `src` change.
- `src/features/listings/components/Home/HomeHero.jsx` — replaced right-side bento with `<ListingBook />`; left column untouched.
- `src/features/listings/pages/Home.jsx` — removed unused `newestListings` prop from `<HomeHero />`.
- Deleted unused files: `src/components/reactbits/Stack/Stack.jsx`, `src/components/reactbits/CircularText/CircularText.jsx`.

## Timing Constants (`listingBook.config.js`)

```js
export const BOOK = {
  FLIP_MS: 900,
  DWELL_MS: 2600,
  REDUCED_DWELL_MS: 5000,
  MAX_ITEMS: 8,
  EASE: [0.645, 0.045, 0.355, 1],
};
```

## Verification

- **`npm run build`:** PASSED (`11.35s`, `2024` modules, `dist/assets/Home-C1ufeuRl.js` `28.56 kB`, `dist/assets/index-DgClIH5W.css` `47.50 kB`).
- **Forbidden token grep** (`indigo|slate|gray|amber|emerald|rose|red|violet|white|black|#000|#fff|mix-blend|italic`) over new/edited hero files: **0 actual violations** (only a comment in `ListingImage.jsx` and `not-italic` in `HomeHero.jsx`).
- **No new dependencies added**; pure CSS 3D transforms + existing `framer-motion`.
- **No new Firestore reads**; reads directly from `useListings()`, `useWishlist()`, and `useGeolocation()`.

## Not Visually Verified

- Live browser screenshots and interaction testing (`1920`, `1440`, `1280`, `1024`, `768`, `390px`, leaf pivot alignment, zero-flash handoff, hover/focus/tab-hidden/off-screen pause, swipe, keyboard arrows, `0`/`1`/`2`/`8` listing cases, missing-image & rent listings) were **not executed** in this session because Chrome remote debugging (`DevToolsActivePort`) is unavailable. The dev server is live with HMR at `http://localhost:5174/`.
- `npm run lint` remains blocked by the pre-existing `eslint.config.js` missing JSX parser config across the repo.
