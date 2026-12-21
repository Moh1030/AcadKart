# Realistic 3D Open-Book Hero Report

## Files Changed

- `src/features/listings/components/Home/listingBook.config.js` — added sheet, curved-strip, bend, riffle-back, and frame-drop threshold constants.
- `src/features/listings/hooks/useBookRotation.js` — removed the 2-pass stop limit so rotation loops indefinitely; added wrap-around `isRiffling` (`4` rapid reverse mini-flips from last → first); added low-end device detection (`hardwareConcurrency <= 4` or `deviceMemory <= 4`) and automatic strip-count halving (`reportLowPerf`); kept hover/focus/hidden-tab/off-screen pause, `decode()` preloading (`1.5s` timeout), next-two image preload, and reduced-motion `5s` crossfade loop.
- `src/features/listings/components/Home/ListingBook.jsx` — rebuilt as a realistic CSS 3D open book using strictly `plum` (`#593c8f`), `mint` (`#a8d5ba`), and `cream` (`#faf6ee`):
  - **Pose & parallax:** `rotateX(20deg) rotateZ(-1.5deg)` with `perspective: 2200px`, `transform-origin: 50% 90%`, `contain: layout paint`, pointer parallax (`±5deg`, `useSpring`) on hover-capable devices only (disabled in reduced-motion and low-end mode).
  - **Lighting (book component only):** soft blurred `plum/[0.22]` (`blur(28px)`) + `plum/30` (`blur(10px)`) table contact shadows at `translateZ(-9cqw)` that shrink on hover (flat fallback on low-end/reduced-motion); diagonal `115deg` `mint/0 → mint/18 → mint/0` page sheen; `inset 0 0 2cqw plum/14` photo frame shadow; `5cqw` gutter shadow gradient (`plum/18 → plum/0`) + `0.5cqw` crease line.
  - **Cover & embossing:** two stacked `plum` plates (`-6cqw`, `-4.2cqw`) with `1px mint/[0.45]` bottom highlight, inline SVG `feTurbulence` cloth texture (`opacity: 0.08`), stamped `mint/50` inner rim frame inset `1cqw`, and bottom-right `BRAND.name` foil mark (`Geist Mono`, `1.4cqw`, `0.2em` tracking).
  - **Progress-tracking paper blocks:** `14` stacked sheet edges per side with horizontal `plum/6` paper-grain `repeating-linear-gradient`; `leftSheets = clamp(round(14 * index / (N - 1)), 2, 12)` and `rightSheets = 14 - leftSheets` fading smoothly via `opacity` transitions.
  - **Spine & ribbon:** `2.2cqw` plum spine with ribbon channel, top & bottom `0.8cqw` `mint/60` headbands, and a `1.8cqw` `mint` bookmark ribbon with V-cut end swinging `±1.2deg` (`4s` loop, disabled in low-end/reduced-motion).
  - **Curved multi-strip turning leaf:** mounted ONLY during flips using recursive **nested** strips (`16` desktop / `10` mobile / `6` low-end, auto-halved on frame drop) driven by one `useMotionValue(0→1)`: `base(t) = -180 * easeInOutCubic(t)`, `bendStep(t) = (5.5 / (S - 1)) * sin(πt)`. Front face clips slice `k` of `DetailsPageFace(currentItem)`; back face (rotated `180deg`) clips slice `S - 1 - k` of `PhotoPageFace(destItem)`. Includes moving leaf lighting overlay and sheared `plum/14` cast shadow underneath.
  - **Wrap-around riffle back:** `4` rapid reverse leaves (`110ms`, staggered `60ms`) sweeping left → right when wrapping from last listing to index `0`.
  - **Flat rest DOM:** resting spread stays flat (no slice copies) with a single `<Link>` to `/listing/:id` (`pointer-events-none` during flips/riffle), running header (`LATEST LISTINGS`), and decorative bottom-right folio number.
  - **Mobile (`<640px`):** single portrait `3/4` page with plum cloth cover, `10` stacked sheet edges with paper grain, and `10`-strip curved leaf pivoting from the left edge.
  - Fixed non-default Tailwind v3 opacity utilities to arbitrary syntax (`plum/[0.22]`, `plum/[0.12]`, `plum/[0.45]`, `mint/[0.45]`).
- `src/features/listings/components/Home/HomeHero.jsx` — lazy-loaded `ListingBook` via `React.lazy` + `Suspense` + `IntersectionObserver` (`rootMargin: '120px'`) with exact aspect-ratio mint skeleton (zero CLS), plus subtle `±6px` spring counter-parallax on the left column.

## Constants (`listingBook.config.js`)

```js
export const BOOK = {
  FLIP_MS: 900,
  DWELL_MS: 2600,
  REDUCED_DWELL_MS: 5000,
  MAX_ITEMS: 8,
  EASE: [0.645, 0.045, 0.355, 1],
  SHEET_LAYERS: 14,
  MIN_VISIBLE_SHEETS: 2,
  LEAF_STRIPS_DESKTOP: 16,
  LEAF_STRIPS_MOBILE: 10,
  LEAF_STRIPS_LOW_END: 6,
  BEND_DEG: 5.5,
  RIFFLE_COUNT: 4,
  RIFFLE_LEAF_MS: 110,
  RIFFLE_STAGGER_MS: 60,
  LOW_FPS_FRAME_MS: 24,
};
```

## Performance Notes

- **Code splitting verified:** `Home` chunk dropped from `26.89 kB` → **`12.69 kB`** (`4.60 kB` gzip); `ListingBook` lazy-loads in its own **`24.12 kB`** (`7.07 kB` gzip) chunk.
- **Zero resting slice DOM:** multi-strip DOM nodes mount **only** during the `900ms` flip; `will-change: transform` applies only while animating or hovering; `contain: layout paint` isolates the book wrapper.
- **Automatic degradation:** `hardwareConcurrency <= 4` or `deviceMemory <= 4` drops strips to `6` and disables blurred table shadows, parallax, and ribbon swing. During flips, `requestAnimationFrame` delta sampling halves strips automatically if average frame delta exceeds `24 ms`.
- **Actual frame rate:** **Not measured** in a live browser in this session.

## Verification

- **`npm run build`:** PASSED (`30.04s`, `2024` modules).
- **Forbidden-token grep** (`\b(indigo|slate|gray|amber|emerald|rose|red|violet|white|black)\b|#[0-9a-fA-F]{3,8}\b|mix-blend|italic`) over all 4 changed files: **0 actual violations** (only `not-italic` in `HomeHero.jsx`).
- **ESLint:** `useBookRotation.js` and `listingBook.config.js` passed with **0 errors, 0 warnings** (`eslint --config project/eslint.config.js`). Repo-wide `npm run lint` remains blocked by pre-existing `eslint.config.js` missing JSX parser config across `.jsx` files.
- **Optional extras skipped:** `ProductCard` 3D tilt was skipped to keep changes scoped cleanly to the hero; left-column `±6px` counter-parallax was included in `HomeHero.jsx`.

## Not Visually Verified

- Live browser screenshots and interactive checks at `1920x1080`, `1440x900`, `1366x768`, `1024x768`, `768x1024`, and `390x844` (cover/cloth texture, growing/shrinking page stacks, ribbon swing, curved leaf slice alignment & moving cast shadow, riffle-back wrap-around, parallax, FPS, zero horizontal scroll, `0`/`1`/`2`/`8` listing cases, missing-image & rent listings) were **not run** because Chrome remote debugging (`DevToolsActivePort`) is unavailable.
