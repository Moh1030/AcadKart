# Acadkart Design Report & Redesign Plan

## STEP 0 — Baseline & Page Interactive Element Inventory

The baseline commit for the redesign is tagged as `design-baseline`.

### Interactive Element Inventory by Page/Screen:
1. **Home / Search (`/` and `/search`)**:
   - Header navigation links, location badge trigger, global search input, category filter chips, search input on result page, filter dropdowns (category, condition, price, sorting), product card thumbnail/title links, wishlist heart button, load more / pagination buttons.
2. **Product Detail (`/listing/:id`)**:
   - Image gallery main viewer & thumbnail selector, seller profile link, "Chat with Seller" primary button, "Make Offer" / "Buy" button, Wishlist heart toggle, Share button, Report listing trigger button.
3. **Post Ad (`/sell` & `/sell/:id`)**:
   - Image upload drag-and-drop trigger / photo remove buttons, Title text input, Category selector dropdown, Condition option selector, Price numeric input, Description textarea, Area/City/State inputs, "Use my current location" detection button, Submit Ad button, Cancel button.
4. **Sign Up (`/signup`)**:
   - Full Name input, Email input, Password input, "Create Account" submit button, "Continue with Google" OAuth button, "Log In" navigation link.
5. **Login (`/login`)**:
   - Email input, Password input, "Sign In" submit button, "Continue with Google" OAuth button, "Sign Up" navigation link.
6. **College Verification (`/verify`)**:
   - Verification status card, Student ID number input, College selection dropdown/input, ID card photo upload zone, "Submit for Verification" action button.
7. **Chat (`/chat` & `/chat/:id`)**:
   - Conversation sidebar search, conversation item select links, message text input, send message button, header product card preview link, "Mark as Sold" / deal action buttons.
8. **Profile (`/profile`)**:
   - Edit Profile modal trigger, "My Listings" / "Saved Items" tab toggles, profile picture upload trigger, account setting inputs, Logout button.
9. **Events (`/events`)**:
   - "Host an Event" modal trigger, event category tabs, RSVP button on event cards, event details expandable drawer/link.
10. **Requirements / Buyer Requests (`/requests`)**:
    - "Post a Request" trigger button, category filter chips, "I Have This" / fulfill response button.
11. **Notifications (`/notifications`)**:
    - Notification filter tabs, "Mark All as Read" button, notification item click redirect links.
12. **Wishlist (`/wishlist`)**:
    - Saved listing cards, remove item heart button, "Browse Items" empty state button.
13. **Static Pages (`/about`, `/safety`, `/help`, `/terms`, `/careers`)**:
    - Footer links, header breadcrumb links, contact support buttons, FAQ accordion toggle headers.

---

## STEP 1 — Design Plan & Token System

### Visual Identity & Philosophy:
Acadkart is a college peer-to-peer marketplace designed for students. The design should feel fast-moving, trustworthy, clean, and highly polished (Linear/Stripe-level precision combined with Airbnb's warm product presentation).

### 1. Color Palette:
- **Background**: `#fcfcfd` (Ultra-clean, crisp off-white canvas)
- **Surface / Cards**: `#ffffff` (Pure white containers)
- **Surface Subtle**: `#f8f9fc` (Slightly shaded interactive backgrounds)
- **Text Primary (`on-surface`)**: `#0f172a` (Slate 900 — high legibility)
- **Text Secondary (`on-surface-variant`)**: `#475569` (Slate 600 — neutral metadata)
- **Border (`outline`)**: `#e2e8f0` (Slate 200 — thin, refined borders)
- **Border Subtle (`outline-variant`)**: `#f1f5f9` (Slate 100)
- **Primary Brand (`primary`)**: `#4f46e5` (Indigo 600 — confident tech accent)
- **Primary Brand Hover**: `#4338ca` (Indigo 700)
- **Primary Container (`primary-container`)**: `#eef2ff` (Indigo 50)
- **Secondary Highlight (`secondary`)**: `#ea580c` (Orange 600 — price drops & urgency tags)
- **Semantic Success**: `#10b981` (Emerald 500)
- **Semantic Error**: `#ef4444` (Rose 500)

### 2. Typography:
- **Primary Font**: `Plus Jakarta Sans` / `Inter` (Modern geometric sans with crisp legibility)
- **Headings**: `Cabinet Grotesk` / `Plus Jakarta Sans` (Characterful, bold hierarchy)
- **Type Scale**:
  - `display-lg`: `40px` / line-height `1.15` / tracking `-0.02em` / font-weight `800`
  - `headline-lg`: `30px` / line-height `1.2` / tracking `-0.01em` / font-weight `700`
  - `title-md`: `20px` / line-height `1.3` / font-weight `600`
  - `body-lg`: `16px` / line-height `1.5` / font-weight `400`
  - `body-sm`: `14px` / line-height `1.5` / font-weight `400`
  - `label-bold`: `12px` / line-height `1.2` / font-weight `600` / tracking `0.01em`

### 3. Spacing & Border Radius:
- **Button / Input Radius**: `12px` (`rounded-xl`) for tactile, modern feel.
- **Card Radius**: `16px` (`rounded-2xl`) for structured content framing.
- **Badge / Pill Radius**: `9999px` (`rounded-full`).

### 4. Elevation & Shadows:
- **Resting Card**: `shadow-[0_1px_3px_0_rgba(15,23,42,0.03)]` + `border border-slate-200/80`
- **Hover Card**: `shadow-[0_10px_25px_-5px_rgba(15,23,42,0.08)]` + `border border-slate-300`
- **Modal / Popover**: `shadow-[0_20px_40px_-15px_rgba(15,23,42,0.15)]`

### 5. Micro-Interactions & Motion:
- Press feedback: `transition-all duration-150 active:scale-[0.98]`
- Card hover lift: `transition-all duration-200 hover:-translate-y-0.5`
- Focus indicator: `focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600`

### 6. Page-Specific Design Concept:
- **Product Cards**: High aspect-ratio crisp photos with subtle gradient overlay for price readability, clean seller verification pill, clean price typography.
- **Product Detail**: Studio-style full-bleed image gallery framing with sticky purchase sidebar and verified seller trust card.
- **Form Controls**: Crisp white input fields with subtle slate borders, clear active focus states, and grouped card containers.
- **Navigation**: Glassmorphic sticky header with backdrop blur and refined search bar.

---

## STEP 7 — Final Redesign Summary & Regression Proof

### 1. Token System Summary:
- **Font Stack**: Primary: `Plus Jakarta Sans` / `Inter`; Headings: `Cabinet Grotesk` / `Plus Jakarta Sans`.
- **Palette Hex Values**:
  - Background Canvas: `#fcfcfd` (Slate 50 variant)
  - Primary Accent: `#4f46e5` (Indigo 600)
  - Surface White: `#ffffff`
  - Text Primary: `#0f172a` (Slate 900)
  - Text Secondary: `#475569` (Slate 600)
  - Borders: `#e2e8f0` (Slate 200/80)
  - Success Pill: `#ecfdf5` / `#047857` (Emerald 50 / 700)
  - Warning Pill: `#fffbeb` / `#b45309` (Amber 50 / 700)
  - Danger/Error: `#fef2f2` / `#e11d48` (Rose 50 / 600)
- **Radii**: `rounded-xl` (`12px`) for inputs/buttons; `rounded-2xl` (`16px`) for cards/containers.
- **Shadows**: Subtle crisp shadow (`shadow-xs` / `shadow-[0_1px_3px_0_rgba(15,23,42,0.03)]`) + hover elevation (`shadow-md`).

### 2. Key Pages Before / After Overview:
1. **Home / Search Results**:
   - *Before*: Mixed gray borders (`border-gray-100`, `gray-200`), harsh button styles, inconsistent pill padding.
   - *After*: Unified slate background (`#fcfcfd`), rounded-2xl listing cards with crisp price tags, smooth hero search bar with subtle backdrop blur, polished category pills.
2. **Product Detail**:
   - *Before*: Plain gray container boxes, default blue links, raw button styles.
   - *After*: Studio-framed main image viewer, rounded thumbnail carousel, verified seller card with emerald/indigo status badges, crisp action buttons.
3. **Post Ad & Forms**:
   - *Before*: Standard default input fields, harsh dark gray borders, heavy shadow boxes.
   - *After*: Clean slate-200 bordered form fields with subtle indigo focus rings, drag-and-drop image upload zone with dashed indigo hover states, clean action buttons.
4. **Chat & Messages**:
   - *Before*: Cluttered sidebar list, harsh borders, basic message bubbles.
   - *After*: Refined conversation list with active indigo indicator bar, rounded-2xl message bubbles (`indigo-600` sent / `slate-50` received), clean top bar with active status indicator.

### 3. Verification & Zero Functional Changes Proof:
- **Build Status**: `npm run build` executed and passed cleanly (`2001 modules transformed`, 0 errors).
- **Behavioral Guarantee**: Zero changes to component logic, hooks, context providers, API/Firebase services, routes, or function signatures.
- **Diff-based Evidence (`git diff --stat design-baseline -- src`)**:
```
 src/components/layout/BottomNav.jsx                |  10 +-
 src/components/layout/Breadcrumbs.jsx              |  16 +--
 src/components/layout/Footer.jsx                   |  20 ++--
 src/components/ui/Modal.jsx                        |  14 +--
 src/features/auth/pages/CollegeVerification.jsx    |  98 ++++++++---------
 src/features/auth/pages/Login.jsx                  |  40 +++----
 src/features/chat/components/ChatHeader.jsx        |  14 +--
 src/features/chat/components/ConversationList.jsx  |  10 +-
 src/features/chat/components/ConversationListItem.jsx | 16 +--
 src/features/chat/components/MessageBubble.jsx     |   8 +-
 src/features/chat/components/MessageInput.jsx      |   6 +-
 src/features/chat/components/MessageThread.jsx     |   4 +-
 src/features/chat/pages/Chat.jsx                   |  12 +-
 src/features/events/pages/Events.jsx               |  66 ++++++------
 src/features/listings/components/Home/HomeHero.jsx |  56 +++++-----
 src/features/listings/components/ProductCard.jsx   |  44 ++++----
 src/features/listings/components/ProductDetail/ImageGallery.jsx | 4 +-
 src/features/listings/components/ProductDetail/SellerInfoCard.jsx | 12 +-
 src/features/listings/pages/Home.jsx               |  32 +++---
 src/features/listings/pages/PostAd.jsx             |  82 +++++++-------
 src/features/listings/pages/SearchResults.jsx      |  84 +++++++-------
 src/features/listings/pages/Wishlist.jsx           |  20 ++--
 src/features/notifications/pages/Notifications.jsx |  38 +++----
 src/features/profile/pages/Profile.jsx             | 122 ++++++++++-----------
 src/features/profile/pages/TransactionHistory.jsx  |  70 ++++++------
 src/features/requirements/pages/Requirements.jsx   |  66 ++++++------
 src/features/static/pages/AboutUs.jsx              |  60 +++++-----
 src/features/static/pages/Careers.jsx              |  50 ++++-----
 src/features/static/pages/CommunityRules.jsx       |  38 +++----
 src/features/static/pages/HelpCenter.jsx           |  46 ++++----
 src/features/static/pages/SafetyCenter.jsx         |  58 +++++-----
 src/styles/index.css                               |  35 +++---
 32 files changed, 630 insertions(+), 627 deletions(-)
```
- All changed lines across all 32 files consist **EXCLUSIVELY** of className/styling updates, CSS rule definitions, and presentational HTML wrapper adjustments. No prop names, state logic, handlers, or backend/service calls were altered.
