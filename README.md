# Acadkart

> Buy, sell & rent with students at colleges near you.

**Acadkart** is a verified, peer-to-peer campus marketplace built on the **Firebase free Spark plan**. Instead of noisy group chats and anonymous posts, students get a calm, fast marketplace to pass along textbooks, electronics, cycles, lab gear, and hostel essentials within their college community—with in-app chat, price offers, rent support, distance awareness, and safe campus meetup spots.

---

## About

Conceptualized in **2025** by **Mohit Kumar Agarwal** (Founder & Designer), Acadkart addresses a simple everyday problem on Indian campuses: buying and selling second-hand student gear through scattered WhatsApp groups is cluttered and risky.

Core principles:
- **Student-first** — designed around college email verification, textbook branch/semester fields, and campus-local discovery.
- **Safety built-in** — verified profiles, private in-app messaging, suggested public meetup spots, and a dedicated Safety Center with listing/user reporting.
- **Sustainable** — passing textbooks, lab equipment, and furniture to the next batch cuts waste and lowers college expenses.
- **Free-tier safe** — runs fully client-side with Firestore Security Rules and Cloudinary image uploads (no Cloud Functions, no Firebase Storage, no paid backend).

---

## Key Features

- **Buy, Sell & Rent**
  - Create sale or rental listings (`day` / `week` / `month` period + optional security deposit).
  - Edit listings, mark items as sold/rented out, and track completed transactions.
  - Optional **Textbook** metadata (`Branch` and `Semester`) and **Safe Meetup Spots** (Library entrance, Main gate, Canteen, Admin block, or custom spot).
- **3D Open-Book Hero Showcase**
  - Pure CSS 3D open-book spread (`preserve-3d`, flat colors, 7 stacked sheet layers, tilted cover & spine) cycling through the newest active listings.
  - Single-link resting spread with zero clutter controls; pauses on hover, focus, hidden tab, or off-screen, and stops automatically after 2 full passes (WCAG 2.2.2 mitigation).
  - Respects `prefers-reduced-motion` (200ms crossfade every 5s) and collapses to a single portrait `3/4` page on `<640px`.
- **Smart Header, Expandable Search & Mega-Dropdown**
  - Hide-on-scroll sticky header with **Buy ▾** mega-dropdown (`AisleList` categories + quick picks), **Rent**, **Events**, **Requests**, and **+ Sell**.
  - Expandable search bar (`/` shortcut) with recent searches (localStorage), category chips, and live matches powered by `AnimatedList`.
  - Global **Command Palette** (`Ctrl/Cmd + K`) to jump across listings and app pages with keyboard navigation.
- **Shared Sort & Filter System**
  - URL-synced filters (`q`, `type`, `category`, `minPrice`, `maxPrice`, `condition`, `maxDistance`, `campus`, `sort`) shared via `useListingFilters`.
  - Sticky `ListingToolbar` (`All | Buy | Rent`, category chips, sort menu) + `FilterDrawer` (desktop side drawer / mobile bottom sheet) + removable `ActiveFilters` chips.
- **Campus Landmark Location**
  - Always visible directly under the logo with a popover to **Use my current location**, **Choose my college**, or **Reset**.
  - Resolves campus landmarks (e.g. `MNIT Jaipur`, `IEM Kolkata`) using manual college selection (`ak_location`), profile college, or GPS reverse-geocoding via OpenStreetMap **Nominatim** + **Overpass** (`800 m` college/university lookup).
  - Computes listing distances (`haversineKm`) and powers the **Nearest first** sort and distance filters.
- **In-App Chat & Make an Offer**
  - Real-time conversations between buyers and sellers without sharing phone numbers.
  - Ticket-style **Make an Offer** messages (`type: 'offer'`, `amount`) with seller-side **Accept / Decline** actions (`offerStatus`) enforced by Firestore rules.
- **Discovery & Student Extras**
  - **My Campus / All India** segmented toggle backed by `sellerCollege` + composite Firestore index.
  - **Wishlist Price-Drop Tags** (saves `{ id, priceAtSave }` in localStorage and flags dropped prices).
  - **Recently Viewed** row on Home (localStorage, capped at 12 per user).
  - **Working Share Button** (`navigator.share` with clipboard fallback + toast).
  - **Events** & **Requirements** (buy requests) boards for campus life.
  - **Notifications** dropdown & page, **Profile** with verification status, and **Transaction History**.
  - **College Verification** flow (`/verify`) with college email check and ID upload via Cloudinary.
  - **Safety Center**, **Help Center**, **Community Rules**, **About**, **Careers**, and report modals for listings/users.

---

## Design System

Acadkart uses a strict **3-color palette** (no gradients, no blur/glassmorphism, no WebGL, no pure `#000`/`#fff`):

| Token | Hex | RGB Channels | Role |
| :--- | :--- | :--- | :--- |
| `plum` | `#593c8f` | `89 60 143` | All text, borders, icons, primary buttons, dark bands, footer |
| `mint` | `#a8d5ba` | `168 213 186` | Card/surface tints (`mint/25`), accents, chips, hover sweeps, success states |
| `cream` | `#faf6ee` | `250 246 238` | Page background only, plus text/icons on solid `plum` fills |

- **Typography:** `Geist` (UI, body, headings), `Geist Mono` (prices, counts, eyebrows, IDs), and `Manrope` 800 (non-italic `Acadkart` wordmark with mint dot).
- **Motion:** Respects `prefers-reduced-motion` across Framer Motion animations and curated React Bits components (`AnimatedList`, `BlurText`, `ClickSpark`, `CountUp`, `Magnet`, `ScrollReveal`, `SpotlightCard`).
- **Accessibility:** Semantic headings, `aria-label` on icon-only controls, `2px` plum focus-visible rings, and AA-compliant text pairs (`plum` on `cream`/`mint`, `cream` on `plum`).

---

## Tech Stack

- **Frontend:** React `18.3.1`, Vite `5.4.2`, React Router DOM `7.18.1`
- **Styling:** Tailwind CSS `3.4.1`, PostCSS, Autoprefixer
- **Motion & Icons:** Framer Motion `12.42.2`, Motion `12.42.2`, GSAP `3.15.0`, Lucide React `0.344.0`
- **Backend / Services (Free Tier):**
  - Firebase `12.16.0` (Authentication & Cloud Firestore on the Spark plan)
  - Cloudinary (unsigned upload presets for listing photos & verification IDs)
  - OpenStreetMap Nominatim & Overpass API (campus landmark geocoding, cached client-side)

---

## Routes

| Path | Page | Description |
| :--- | :--- | :--- |
| `/` | `Home` | 3D open-book hero, Buy/Sell/Rent explainer, recently viewed, latest listings, trust tiles, closing CTA |
| `/search` | `SearchResults` | Shared toolbar, filter drawer, active chips, URL-synced search & sort |
| `/listing/:id` | `ProductDetail` | Photo gallery, price/rent/deposit, meetup spot, Make an Offer, share, report, seller card, similar items |
| `/sell`, `/sell/:id` | `PostAd` | Create or edit a sale/rent listing (with Textbook & Meetup Spot fields) |
| `/chat` | `Chat` | Real-time conversations and ticket-style offer negotiation |
| `/wishlist` | `Wishlist` | Saved items with automatic price-drop tags |
| `/notifications` | `Notifications` | Offer, message, event, and account alerts |
| `/profile`, `/profile/:id` | `Profile` | User profile, active/sold listings, verification badge, sales summary |
| `/transactions` | `TransactionHistory` | Completed buy/sell/rent transaction history |
| `/events` | `Events` | Campus events board with RSVPs |
| `/requirements` | `Requirements` | Student "wanted" / buy request board |
| `/login`, `/signup` | `Login`, `SignUp` | Firebase Auth sign-in and onboarding with college picker |
| `/verify` | `CollegeVerification` | College email + student ID verification submission |
| `/about`, `/safety`, `/help`, `/community-rules`, `/careers` | Static pages | Mission, safety guidelines, FAQs, rules, and careers |

---

## Project Structure

```text
.
├── public/                     # Static assets & college dataset
├── scripts/                    # Utility scripts (e.g. migratePrivate.js)
├── tests/                      # firestore.rules.test.js
├── firestore.rules             # Strict Spark-plan rules + catch-all deny
├── firestore.indexes.json      # Composite index for My Campus queries
├── firebase.json               # Hosting, Firestore, and Emulator config
├── tailwind.config.js          # 3-color palette, fluid type & spacing tokens
├── DESIGN_V2_REPORT.md         # Full redesign report
├── FIX_REPORT.md               # Latest 3D open-book hero & landmark patch notes
└── src/
    ├── app/                    # App.jsx, providers.jsx, routes.jsx
    ├── config/                 # brand.js (centralized brand name/tagline)
    ├── contexts/               # Auth, Chat, Listings, Notifications, Toast, Wishlist
    ├── components/
    │   ├── common/             # ErrorBoundary
    │   ├── layout/             # Header (Logo, LocationBadge, NavLinks, NotificationBell, ProfileMenu), Footer, BottomNav, Layout
    │   ├── reactbits/          # Installed React Bits UI components
    │   ├── skeletons/          # Loading skeletons
    │   └── ui/                 # PremiumButton, ListingImage, CommandPalette, EmptyIllustration, etc.
    ├── features/
    │   ├── auth/               # Login, SignUp, CollegeVerification
    │   ├── chat/               # ConversationList, MessageBubble, offer UI
    │   ├── events/             # Campus events board
    │   ├── listings/           # Home, ListingBook, SearchResults, ProductDetail, PostAd, Wishlist, Toolbar/
    │   ├── notifications/      # Notifications page
    │   ├── profile/            # Profile & TransactionHistory
    │   ├── reports/            # ReportListingModal, ReportUserModal
    │   ├── requirements/       # Requirements board
    │   └── static/             # About, Safety, Help, Community Rules, Careers
    ├── hooks/                  # useGeolocation, useDocumentTitle, etc.
    ├── styles/                 # index.css (CSS RGB variables, layout container, utilities)
    └── utils/                  # colleges, errorHandler, format, geo, landmark, recentlyViewed, types
```

---

## Getting Started

### Prerequisites
- Node.js `18+` and npm
- A Firebase project on the free **Spark** plan (Authentication + Cloud Firestore enabled)
- A Cloudinary account with two unsigned upload presets (listing photos & verification IDs)

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env` and fill in your values:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_CLOUDINARY_CLOUD_NAME=
VITE_CLOUDINARY_UPLOAD_PRESET=
VITE_CLOUDINARY_VERIFICATION_PRESET=
```

### 3. Run locally
```bash
npm run dev
```

### 4. Available Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run test:rules` | Run Firestore security rules unit tests (`tests/firestore.rules.test.js`) |
| `npm run lint` | Run ESLint across the repo *(see Known Notes below)* |

---

## Firebase Security & Deployment

Firestore rules (`firestore.rules`) protect every collection and end with a **catch-all deny**:
- `users/{userId}` (`get` only, no `list`; sensitive fields live under `users/{userId}/private/info`)
- `admins/{uid}` (read own/admin only, client writes denied)
- `listings/{listingId}` (verified users only for `create`; validates `price`, `views`, optional `listingType` in `['sale','rent']`, `rentPeriod` in `['day','week','month']`, and non-negative numeric `deposit`)
- `conversations/{convId}` & `messages/{msgId}` (participant-only; receiver may update only `seen` or `offerStatus` on `type == 'offer'` docs)
- `notifications`, `events`, `requirements`, `reports`, `verificationRequests`, `transactions`

Composite index (`firestore.indexes.json`):
- `listings`: `sellerCollege ASC`, `createdAt DESC` (powers the **My Campus** filter)

Deploy rules and indexes:
```bash
firebase deploy --only firestore:rules,firestore:indexes
```

Deploy hosting after building:
```bash
npm run build
firebase deploy --only hosting
```

---

## OpenStreetMap Attribution & API Usage

Campus landmark detection uses **OpenStreetMap** data via **Nominatim** and the **Overpass API**.
- Geocoding results are cached in `localStorage` for **7 days** (rounded to 3 decimals).
- Network requests are throttled to at most **1 request per second** (`1050 ms` minimum interval).
- *Location data © OpenStreetMap contributors.*

---

## Known Notes & Documentation

- **`eslint.config.js`:** Currently lacks JSX parser configuration, so `npm run lint` reports parsing errors across `.jsx` files (unrelated to runtime/build; `npm run build` passes cleanly).
- **Reports:** See [DESIGN_V2_REPORT.md](DESIGN_V2_REPORT.md) and [FIX_REPORT.md](FIX_REPORT.md) for redesign details, timing constants, WCAG 2.2.2 notes, and verification logs.
- **License / Ownership:** Private project codebase for Acadkart.
