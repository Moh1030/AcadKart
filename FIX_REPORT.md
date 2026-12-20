# AcadKart 3D Open-Book Hero & Landmark Patch Report

## Files Changed

- `src/styles/index.css` — consolidated `:root` block with real `--header-h` (`60px` mobile / `72px` at `min-width: 1024px`).
- `src/features/listings/components/Home/HomeHero.jsx` — viewport-fitting hero (`lg:min-h-[calc(100svh-var(--header-h))]`, `paddingBlock: clamp(0.75rem, 2vw, 2rem)`), width+height `clamp()` typography (`h1` and sub copy), fluid vertical gaps, stats row preserved so hero fits above the fold at `1366x768` and `1440x900`.
- `src/features/listings/components/Home/ListingBook.jsx` — rebuilt as a real CSS 3D open book (`preserve-3d`, flat colors only): tilted `rotateX(16deg)` with `perspective: 2000px`, flat `plum/10` ellipse table shadow, back cover board (`translateZ(-5cqw)`), cover thickness board (`translateZ(-3.2cqw)`) with `1px mint/50` bottom hairline, **7 stacked sheet layers** per side (`PaperBlock` stepped `-0.42cqw` in Z so sheet 7 sits cleanly in front of the cover thickness board), centered `2.4cqw` plum spine with `1px mint/50` side lines, shallow V top pages (`rotateY(+3deg)` / `rotateY(-3deg)`) via Tailwind transform classes so hover `translateZ(0.6cqw)` lifts properly, `3cqw` `plum/10` gutter shading, **2 thin paper backing sheets** behind the turning leaf, flat plum curl opacity (`0 → 0.1 → 0`), NO page number, NO controls/buttons/heart/links below the book. Entire resting spread wrapped in ONE `<Link to="/listing/:id">` (`pointer-events-none` during flip), arrow nudges `3px` on hover; `<640px` renders a single portrait `3/4` page with cover & 7 stacked sheet layers pivoting at the left edge. `0` listings renders an empty spread linking to `/sell`.
- `src/features/listings/hooks/useBookRotation.js` — removed manual navigation/edge/swipe/keyboard API; added `MAX_AUTO_PASSES = 2` stop-after-2-full-passes rule; retained `decode()` preloading (`1.5s` timeout), next-two background preload, `IntersectionObserver` (`threshold: 0.3`), `visibilitychange`, hover/focus pause, and reduced-motion `5s` crossfade. Exposes `{ index, nextIndex, isFlipping, isPaused, flipProps }`.
- `src/utils/landmark.js` — rewrote `shortenCollegeLabel(name, city)` to never strip words into fragments like `"Engineering & Management"`; keeps known/parenthetical acronyms and builds acronyms from capitalized significant words (ignoring `of`, `and`, `the`, `for`, `&`), appending city only when acronym length `< 6` and city isn't already in the name. Removed redundant duplicate conditional branch.
- `src/components/layout/Header/LocationBadge.jsx` — passes `cityName` into `shortenCollegeLabel(fullName, cityName)`, stores `fullLabel: fullName` in `ak_location`, and sets button `title` to the full college name.

## Timing Constants (`listingBook.config.js`)

```js
export const BOOK = {
  FLIP_MS: 900,
  DWELL_MS: 2600,
  REDUCED_DWELL_MS: 5000,
  MAX_ITEMS: 8,
  EASE: [0.645, 0.045, 0.355, 1],
};
// useBookRotation.js
const MAX_AUTO_PASSES = 2;
```

## WCAG 2.2.2 Note

The visible pause/stop/prev/next controls were removed from the hero book by explicit request so the entire open spread acts as a single clean link. To mitigate WCAG 2.2.2 (Pause, Stop, Hide):
- Auto-rotation pauses on pointer hover, keyboard focus inside the book, hidden browser tab (`visibilitychange`), and when the book scrolls off-screen (`IntersectionObserver`, threshold `0.3`).
- Auto-rotation permanently stops after **2 full passes** (`items.length * 2` turns), remaining static thereafter while keeping the `<Link>` interactive.
- Under `prefers-reduced-motion`, the 3D turn is disabled in favor of a `200ms` crossfade every `5s` with the same 2-pass stop rule.

## Image Fallback Note

The black square with a white `"M"` observed in earlier screenshots originates from that listing's **own uploaded photo**, not from the layout or CSS blending (`mix-blend-mode` is absent). `ListingImage.jsx` always renders photos on a solid `mint` backing with `object-fit: cover` and a `1px plum/25` border, falling back to a `mint` tile with a `plum` category icon if the image fails to load (`onError`).

## Verification

- **`npm run build`:** PASSED (`10.22s`, `2024` modules, `dist/assets/Home-BeFKy17Q.js` `26.89 kB`, `dist/assets/index-IeMFMFDM.css` `48.25 kB`).
- **Forbidden token grep** (`\b(indigo|slate|gray|amber|emerald|rose|red|violet|white|black)\b|#[0-9a-fA-F]{3,8}\b|mix-blend|italic|gradient|blur`) over all 6 modified/hero files: **0 actual violations** (only `not-italic` in `HomeHero.jsx` and `"no gradient"` / `"no blur"` comments in `ListingBook.jsx`).
- **`shortenCollegeLabel` check (Node ESM):**
  - `"Institute of Engineering & Management"` + `"Kolkata"` → `"IEM Kolkata"`
  - `"Malaviya National Institute of Technology"` + `"Jaipur"` → `"MNIT Jaipur"`
  - `"Malaviya National Institute of Technology (MNIT)"` + `"Jaipur"` → `"MNIT Jaipur"`
  - `"Indian Institute of Technology Bombay"` + `"Mumbai"` → `"IITB Mumbai"`
  - `"BITS Pilani"` + `"Pilani"` → `"BITS Pilani"`
  - `"St. Xavier College"` + `"Ranchi"` → `"St. Xavier College"`
- **No new dependencies added**; pure CSS 3D transforms + existing `framer-motion`.
- **No new Firestore reads**; reads directly from `useListings()` and `useGeolocation()`.

## Not Visually Verified

- Live browser screenshots and interaction testing at `1920x1080`, `1440x900`, `1366x768`, `1280x720`, `1024x768`, `768x1024`, and `390x844` (viewport fit with no scroll, visible cover/sheet thickness/spine, hover lift, zero-flash page turn, click-through right after a turn, no horizontal scroll) were **not executed** in this session because Chrome remote debugging (`DevToolsActivePort`) is unavailable. The dev server is running with HMR at `http://localhost:5174/`.
- **`npm run lint`:** exited `1` (`118` errors, `2` warnings) due to the pre-existing `eslint.config.js` missing JSX parser config across `.jsx` files. **0 errors/warnings** in our modified `.js` files (`useBookRotation.js`, `landmark.js`, `listingBook.config.js`).
