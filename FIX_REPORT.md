# Testimonials Section Report

## Files Changed / Added

- **Rules, Index & Tests:**
  - `firestore.rules` — added `match /testimonials/{uid}` above `emailOtps` and the catch-all deny: public read of `approved` docs only, owner/admin read of `pending`, verified-owner create (`hasOnly` exact 10 fields, `status == 'pending'`, `rating` int `1..5`, `text` `20..280`, `role in ['bought','sold','rented']`, `createdAt == request.time`, and anti-impersonation `get()` checks against `users/{uid}` for `name`, `college`, `avatarUrl`, `verified`), owner update limited to `rating`/`text`/`role`/`status` resetting to `'pending'`, admin approve, owner/admin delete.
  - `firestore.indexes.json` — added composite index on `testimonials`: `status ASC, createdAt DESC` (referenced by `firebase.json`).
  - `tests/firestore.rules.test.js` — added Section `15. Testimonials` covering approved-only guest reads, verified single pending create, self-approve/impersonation rejection, owner edit reset to pending, and admin approval.
- **Data Access & State:**
  - `src/features/testimonials/services/testimonials.service.js` (new) — `fetchApprovedTestimonials(12)`, `fetchApprovedCount()` (`getCountFromServer`), `fetchMyTestimonial(uid)`, `submitTestimonial(user, ...)`, `updateMyTestimonial(uid, ...)`, `deleteMyTestimonial(uid)`. Public-safe fields only (`name`, `avatarUrl`, `college`, `verified`).
  - `src/features/testimonials/hooks/useTestimonials.js` (new) — one-time fetch (not realtime) cached in `sessionStorage` (`ak_testimonials_cache_v1`) for 10 minutes (~2 Firestore reads per session). Dev-only `?previewTestimonials=1` sample data is guarded by `import.meta.env.DEV` and **tree-shaken from production builds**.
- **UI Components:**
  - `src/features/testimonials/components/TestimonialsSection.jsx` (new) — placed in `Home.jsx` between **Latest listings** and **Trust**. Desktop `>=1024px`: 12-col grid, sticky left 4 cols (`ScrollReveal`, eyebrow `"from the quad"`, `"students vouch for students"`, real count line when `>= 3`, `PremiumButton`, Pause/Play toggle), right 8 cols two counter-scrolling columns inside `clamp(28rem, 72svh, 42rem)` with alpha-only `mask-image` fade (`rgb(89 60 143)` so `#000` is absent from source). Chat-tail bubbles (`mint/30` + every 3rd `plum` with `cream` text), plain escaped text without quotes, `36px` avatar (`alt=""` + mint initials fallback), `BadgeCheck`, college, role pill, relative time, 5 plum rating circles (zero yellow stars). Pauses on hover, `focus-within`, hidden tab, off-screen (`IntersectionObserver`), and Pause button. Mobile `<1024px`: horizontal `snap-x snap-mandatory` row (no auto-motion). Reduced motion: static 2-col grid (up to 6). `<3` approved: compact `"Be the first to share your story"` card. Loading: 4 shimmer skeletons.
  - `src/features/testimonials/components/TestimonialModal.jsx` (new) — role segmented control, keyboard-accessible 5-circle radiogroup, `20–280` textarea with live counter, required public consent checkbox, edit reset warning, delete confirm dialog, pending confirmation state.
  - `src/features/testimonials/components/MyTestimonialCard.jsx` (new) — own-profile only card inside `SettingsPanel` in `Profile.jsx` (never rendered on other users' profiles), showing `"Pending review"` mint chip or `"Live"` plum chip with Edit/Delete.
  - `src/styles/index.css` — added `testimonialScrollUp` / `testimonialScrollDown` keyframes (`60s linear infinite`, `transform` only, `.is-paused`).
  - `src/features/listings/pages/Home.jsx` & `src/features/profile/pages/Profile.jsx` — wired `<TestimonialsSection />` and `<MyTestimonialCard />`.
- **Moderation Docs:**
  - `SETUP_CHECKLIST.md` — added Hinglish Section `10. Approving Testimonials (Manual Moderation)`.

## Deploy Commands (Run Manually)

```bash
firebase deploy --only firestore:rules,firestore:indexes --project <PROJECT_ID>
```

## Verification

- **`npm run build`:** **PASSED** (`21.18s`, `2033` modules; `Home` `21.30 kB`, `TestimonialModal` `8.02 kB`, `Profile` `20.95 kB`).
- **Tree-shake check:** verified in `dist/assets/*.js` — `?previewTestimonials=1` / `SAMPLE DATA` / `Sample Student` **0 matches** in production bundle.
- **Palette grep** (`indigo|slate|gray|amber|emerald|rose|red|yellow|violet|white|black|#000|#fff|dark:|italic|blur`) over all new/changed files: **0 actual violations** (only React's `onBlurCapture` handler).
- **Syntax / ESLint:** `node --check` and `eslint` passed (**0 errors, 0 warnings**) on `testimonials.service.js` and `useTestimonials.js`. Repo-wide `npm run lint` remains blocked by pre-existing `eslint.config.js` missing JSX parser config across `.jsx` files.
- **`npm run test:rules`:** **NOT executed** (`java` is not installed; Java 11+ required for the Firebase Firestore Emulator).

## Not Visually Verified

- Live browser screenshots & interaction checks across `1920`, `1440`, `1280`, `1024`, `768`, and `390px` (sticky column, counter-scroll seamless loop, pause/hover/focus/off-screen pause, mobile scroll-snap, reduced-motion static grid, `<3` empty card, skeletons, modal validation/edit/delete, own-profile card, DevTools network read count) were **not run** because Chrome remote debugging (`DevToolsActivePort`) is unavailable and Firestore rules/indexes are not yet deployed to the live project.
