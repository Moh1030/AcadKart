# AcadKart Design V2 Report — "Campus Notice Board, Premium Editorial"

## Direction & Strict 3-Color Roles (No Dark Mode)

- **Cream** (`#faf6ee`, `--cream: 250 246 238`): **page background ONLY**, plus text/icons on plum fills. Removed from card fills (`card` elements use `mint/30`).
- **Plum** (`#593c8f`, `--plum: 89 60 143`): all text, borders, primary buttons, nav base, marquee band, closing CTA band, footer, icons.
- **Mint** (`#a8d5ba`, `--mint: 168 213 186`): surfaces/cards (`bg-mint/30`), emphasized cards (solid `bg-mint`), How It Works band, chips, hover sweeps, highlighter swash behind italic hero words, success states.
- **Dark mode & `ThemeToggle`:** Removed (`src/components/ui/ThemeToggle.jsx` deleted, `data-theme` removed from `index.html`, `src/styles/index.css`, `Footer.jsx`, `ProfileMenu.jsx`, `CommandPalette.jsx`).

## Typography

- Display: **Instrument Serif** (`400`, italic) — hero `clamp(3.5rem, 9vw, 7.5rem)` (`line-height: 0.92`, `letter-spacing: -0.035em`), section headlines `clamp(2.25rem, 5vw, 4rem)`, footer wordmark `~12vw`.
- UI / body / buttons: **Manrope** (`400`–`800`).
- Numbers / prices / IDs: **DM Mono** (`400`, `500`).
- Fontshare / Cabinet Grotesk removed.

## Premium Button System

- Reusable `<PremiumButton>` in `src/components/ui/PremiumButton.jsx` + `.btn-primary`, `.btn-primary-inverted`, `.btn-secondary`, `.btn-danger`, `.btn-ghost`, `.btn-link`, `.btn-icon` in `src/styles/index.css`.
- Mint bottom-up sweep (`translateY(100% -> 0)`, `350ms cubic-bezier(.22,1,.36,1)`), trailing 32px circle with `ArrowUpRight` rotating 45° on hover.
- Hero CTA and header `Post Ad` wrapped in `Magnet` (`padding={40}`, `strength={3}`, desktop only).

## 8-Section Landing Page (`Home.jsx` + `components/Home/*`)

1. **Hero (cream canvas):** 7/5 asymmetric grid, eyebrow, Instrument Serif headline with `BlurText` + skewed mint `.highlighter` swash on *campus*, `RotatingText` mint pill (`textbooks | cycles | laptops | hostel essentials | lab coats`), Primary + Secondary `PremiumButton`, real `CountUp` active listing count; right side draggable `Stack` (4 newest listings) + `CircularText` badge (hidden `< 768px`, static fallback `< 2`).
2. **Marquee band (solid plum):** `ScrollVelocity` with Instrument Serif italic cream category names and mint star separators (pauses on hover, static under `prefers-reduced-motion`).
3. **Categories (cream):** lazy-loaded `FlowingMenu` full-width Instrument Serif rows with mint hover sweep + sample listing thumbnails; mobile falls back to a 2-column grid of mint cards.
4. **Recently listed near you (cream):** `My Campus / All India` segmented toggle + notice-board `ProductCard`s with `ScrollReveal` stagger + tertiary `"View all"` `.btn-link`. (Plus `Recently Viewed` row above categories when non-empty.)
5. **How it works (solid mint band):** `01 / 02 / 03` oversized Instrument Serif numerals in plum + `ScrollReveal`.
6. **Trust bento (cream):** 4 uneven `SpotlightCard` tiles (`bg-mint/30`, `1.5px plum` border, mint spotlight, icons inside solid plum circles).
7. **Closing CTA (solid plum band):** giant cream Instrument Serif line with `ShinyText` (used strictly once) + inverted Primary `PremiumButton`.
8. **Footer (solid plum):** cream text, oversized Instrument Serif `Acadkart` wordmark (`clamp(3.75rem, 12vw, 11rem)`), Manrope links.

## React Bits Components (`src/components/reactbits/*`, No WebGL / No `ogl`)

1. `PillNav` — `NavLinks.jsx` (plum base, mint pills, plum text; hover cream text on plum)
2. `BlurText` — `HomeHero.jsx` headline entrance
3. `RotatingText` — `HomeHero.jsx` rotating item pill
4. `CountUp` — `HomeHero.jsx` real active listing count
5. `Stack` — `HomeHero.jsx` right-column draggable listing cards
6. `CircularText` — `HomeHero.jsx` rotating badge (`VERIFIED STUDENTS • CAMPUS ONLY •`)
7. `ScrollVelocity` — `CategoryChips.jsx` solid plum marquee band (lazy)
8. `FlowingMenu` — `Home.jsx` category rows (lazy)
9. `SpotlightCard` — `TrustBanner.jsx` 4 bento tiles (lazy)
10. `ScrollReveal` — `Home.jsx`, `HowItWorks.jsx`, `AboutUs.jsx`, `SafetyCenter.jsx`, `CommunityRules.jsx` (lazy)
11. `Magnet` — `Header.jsx` (`Post Ad`) + `HomeHero.jsx` (`Post an Ad`), desktop only (`padding 40, strength 3`)
12. `ClickSpark` — `ProductCard.jsx` & `ProductInfo.jsx` wishlist heart (`sparkColor="rgb(var(--plum))"`)
13. `AnimatedList` — `NotificationBell.jsx` + `ConversationList.jsx`
14. `ShinyText` — `ClosingCTA.jsx` (used once, lazy)

## Commits (Phase 0 → Phase 6)

| Commit | Description |
| --- | --- |
| `717db0c` | `phase-0: baseline audit` (`design-v2-baseline` tag: 746 non-palette lines across 64 files) |
| `899d98e` | Initial Phase 1 pass (superseded by `9b91665`) |
| `b647b8a` | Initial Phase 2 sweep (superseded by `9b91665`) |
| `63cf880` | Phase 3 React Bits base components |
| `b2105c7` | Phase 4 free-tier features (My Campus, Make an Offer, Meetup Spots, Textbook fields/filters, Share + Flag icon, Recently Viewed, Wishlist Price-Drop, Command Palette, Empty States) |
| `bf9b945` | Phase 5 fixes (`Profile.jsx` `sales`, `useDocumentTitle`, `aria-label` gaps, `Notifications.jsx` fallback icon map, `SearchResults.jsx` textbook chips) |
| `9b91665` | Superseded Phase 1–2: strict 3-color roles (cream page only, plum ink/borders, mint surfaces), Instrument Serif + Manrope + DM Mono, `PremiumButton`, removed `ThemeToggle` & dark mode, added `RotatingText`/`FlowingMenu`/`ShinyText`, updated `PillNav`/`ScrollVelocity`/`Magnet` |
| `2e063dc` | Superseded Phase 3: 8-section editorial landing page (`HomeHero`, `CategoryChips`, `HowItWorks`, `TrustBanner`, `ClosingCTA`, `Home`) |

## Firestore Rules & Indexes (Deploy Required)

- **`firestore.rules`**:
  - `conversations/{convId}/messages/{msgId}` `allow create`: allows optional `type == 'offer'` with numeric `amount > 0`.
  - `conversations/{convId}/messages/{msgId}` `allow update`: receiver can update only `seen` (`true`) OR (when `resource.data.type == 'offer'`) only `offerStatus` (`'accepted' | 'declined'`).
  - Catch-all deny preserved.
- **`firestore.indexes.json`** & **`firebase.json`**:
  - Composite index on `listings`: `sellerCollege ASC`, `createdAt DESC`.

Deploy with:
```bash
firebase deploy --only firestore:rules,firestore:indexes
```

## Verification & WCAG AA Contrast

- **Palette grep:** `0` matches across `src/` (excluding CSS comments in `src/styles/index.css`) for non-palette color utilities, raw hex, `white`/`black`, `backdrop-blur`, `bg-gradient-`, `ThemeToggle`, `data-theme`, or `text-mint`.
- **Production build:** `npm run build` PASSED (2026 modules, `dist/assets/index-DXHmY5mq.css` `48.18 kB`, lazy chunks verified: `ShinyText` 0.34 kB, `ScrollReveal` 0.40 kB, `SpotlightCard` 0.78 kB, `ScrollVelocity` 1.40 kB, `FlowingMenu` 2.71 kB).
- **Blended WCAG AA contrast ratios:**
  - `plum` on `cream`: **7.89:1** (AAA)
  - `cream` on `plum`: **7.89:1** (AAA)
  - `plum` on solid `mint`: **5.22:1** (AA)
  - `plum` on `mint/30` over `cream` (`rgb(225 236 222)`): **6.99:1** (AA+)
  - `cream/70` on `plum`: **4.78:1** (AA)
  - `plum/80` on `cream`: **4.82:1** (AA)
  - `plum/85` on `mint/30`: **4.99:1** (AA)
  - Note: `plum/70` on `cream` is `3.78:1` (passes AA large text/eyebrows; muted small copy should prefer `plum/80`–`plum/85` where possible).

## Known Limitations (Not Tested / Out of Scope)

- `npm run lint` fails due to a **pre-existing** `eslint.config.js` missing JSX parser config across the repo (unchanged in this task).
- Automated Chrome visual walkthrough at `375px`, `768px`, and `1280px` was **not executed** because Chrome remote debugging (`DevToolsActivePort`) was unavailable; the Vite dev server is running live at `http://localhost:5174/` for direct inspection.
- Firestore rules emulator tests (`npm run test:rules`) were not executed in this session.
- React Bits components are clean local JS+Tailwind implementations (no `jsrepo` remote fetch, no WebGL / `ogl`).
