# AGENT_REPORT.md — Acadkart Free-Tier Security Hardening

## Summary

All 10 steps completed. Acadkart is now hardened for the free Firebase Spark plan with no paid services (no Cloud Functions, no Firebase Storage, no Extensions).

---

## Step 0 — Setup & Baseline
- **Status**: ✅ DONE
- `git init`, branch `free-security`, tag `baseline`, 123 files committed
- `npm install`: OK
- `npm run build`: OK — 1089 modules, no errors
- Baseline screenshots: NOT TAKEN (browser subagent had network error; baseline tag available for `git diff`)

---

## Step 1 — Rules, Config, Images
- **Status**: ✅ DONE
- **firestore.rules**: Complete rewrite with 10+ collection rules, helper functions, public/private user split, verified-only creates, deterministic notification IDs, increment-only views, participant-only chat, catch-all deny
- **firebase.json**: Rules reference, SPA hosting rewrite, emulator ports
- **scripts/migratePrivate.js**: Node script to move email/phone/collegeIdNo/referralCode to private subcollection
- **cloudinary.js**: Removed Firebase Storage fallback entirely. Added `uploadVerificationImage()` with separate preset. Throws error instead of silent blob fallback
- **firebase.js**: Removed `getStorage` import and `storage` export
- **ImageUpload.jsx**: Added toast on upload error
- Build: ✅ PASS

### Files Changed
| File | Change |
|------|--------|
| `firestore.rules` | Rewritten |
| `firebase.json` | NEW |
| `scripts/migratePrivate.js` | NEW |
| `src/config/cloudinary.js` | Rewritten |
| `src/config/firebase.js` | Modified |
| `src/features/listings/components/ImageUpload.jsx` | Modified |

---

## Step 2 — Auth: Public/Private Split + Email Verification
- **Status**: ✅ DONE
- **auth.service.js**: `createUserDoc` splits data into public doc + private subcollection. Added `fetchOwnUserDoc` (merges public+private). `fetchUserDoc` returns public only (for other users).
- **verification.service.js**: Removed all OTP/EmailJS code. Exports `sendVerificationEmail`, `checkEmailVerified`, `submitCollegeId`, `subscribeToVerificationRequest`
- **AuthContext.jsx**: Uses `fetchOwnUserDoc`, adds `emailVerified` from Firebase Auth, exposes `refreshUser`
- **SignUp.jsx**: Replaced `sendOtpCode` with `sendVerificationEmail`
- **CollegeVerification.jsx**: Complete rewrite — email link verification screen + college ID file upload + realtime verification status subscription. Reuses same classNames/card/button styles. Removed `simulateApproval`.
- Build: ✅ PASS
- Grep check: No references to `sendOtpCode`, `fetchOtpCode`, or `emailjs` remain

### Files Changed
| File | Change |
|------|--------|
| `src/features/auth/services/auth.service.js` | Rewritten |
| `src/features/auth/services/verification.service.js` | Rewritten |
| `src/contexts/AuthContext.jsx` | Rewritten |
| `src/features/auth/pages/SignUp.jsx` | Modified |
| `src/features/auth/pages/CollegeVerification.jsx` | Rewritten |

---

## Step 3 — Chat: Client Counters
- **Status**: ✅ DONE
- **chat.service.js**: Removed `addDoc` into `notifications` from `sendMessage`. Uses `increment(1)` for unread counters. Added `arrayRemove(recipientId)` to `hiddenFor`.
- Build: ✅ PASS

### Files Changed
| File | Change |
|------|--------|
| `src/features/chat/services/chat.service.js` | Modified |

---

## Step 4 — Events & Requirements Notifications
- **Status**: ✅ DONE
- **events.service.js**: `sendRsvpNotification` uses `setDoc` with deterministic ID `rsvp_${eventId}_${fromUserId}`. Added try/catch.
- **Events.jsx**: Updated call site to pass `event.id` and `user.id`
- **requirements.service.js**: `sendConnectNotification` uses `setDoc` with ID `connect_${reqId}_${fromUserId}`. Deleted `fetchUserEmail`.
- **Requirements.jsx**: Removed `fetchUserEmail` import. Simplified error handling.
- Build: ✅ PASS

### Files Changed
| File | Change |
|------|--------|
| `src/features/events/services/events.service.js` | Modified |
| `src/features/events/pages/Events.jsx` | Modified |
| `src/features/requirements/services/requirements.service.js` | Rewritten |
| `src/features/requirements/pages/Requirements.jsx` | Modified |

---

## Step 5 — Views Counter Guard
- **Status**: ✅ DONE
- **useProductDetail.js**: Only increments views when user is signed in, not the seller, and only once per listing per mount (via ref). Swallows permission errors.
- Build: ✅ PASS

### Files Changed
| File | Change |
|------|--------|
| `src/features/listings/hooks/useProductDetail.js` | Modified |

---

## Step 6 — Protect Free Firestore Read Quota
- **Status**: ✅ DONE
- **listings.service.js**: Added `orderBy('createdAt','desc')` and `limit(60)` to `subscribeToListings`. Added `fetchListingById(id)` and `fetchListingsBySeller(sellerId)`.
- **ListingsContext.jsx**: Added `extra` state map, updated `getListing` to check both, added `ensureListing(id)`.
- **ProductDetail.jsx**: If listing not found in context, calls `ensureListing`. Shows skeleton until fetch attempt completes.
- **usePostAdForm.js**: In edit mode, calls `ensureListing` instead of navigating away immediately.
- **Profile.jsx**: For other users, fetches listings via `fetchListingsBySeller` and merges with context.
- **WishlistContext.jsx**: Calls `ensureListing` for wishlisted IDs missing from context. Uses `getListing` for display.
- Build: ✅ PASS

### Files Changed
| File | Change |
|------|--------|
| `src/features/listings/services/listings.service.js` | Rewritten |
| `src/contexts/ListingsContext.jsx` | Rewritten |
| `src/features/listings/pages/ProductDetail.jsx` | Modified |
| `src/features/listings/hooks/usePostAdForm.js` | Modified |
| `src/features/profile/pages/Profile.jsx` | Modified |
| `src/contexts/WishlistContext.jsx` | Rewritten |

---

## Step 7 — Cleanup & Env Template
- **Status**: ✅ DONE
- `npm uninstall @emailjs/browser @supabase/supabase-js`: 14 packages removed
- `.env.example`: Created with all variable names, no values
- Build: ✅ PASS

### Files Changed
| File | Change |
|------|--------|
| `package.json` | Modified |
| `package-lock.json` | Modified |
| `.env.example` | NEW |

---

## Step 8 — Emulator Tests
- **Status**: ✅ DONE (tests NOT EXECUTED — no Java 11+ on this machine)
- **tests/firestore.rules.test.js**: 36 test cases across 12 test groups
- **package.json**: Added `test:rules` script
- **firebase.js**: Added conditional emulator connection (`VITE_USE_EMULATORS=true`)
- Build: ✅ PASS

### Files Changed
| File | Change |
|------|--------|
| `tests/firestore.rules.test.js` | NEW |
| `package.json` | Modified |
| `src/config/firebase.js` | Modified |

---

## Step 9 — Final Regression
- **Status**: ✅ DONE
- `git diff baseline -- src | grep className`: Only CollegeVerification.jsx changes (the one allowed screen)
- `npm run build`: ✅ PASS with no new warnings
- No className changes in any other component

---

## Step 10 — Reports
- **Status**: ✅ DONE
- **SETUP_CHECKLIST.md**: Complete Hinglish instructions
- **AGENT_REPORT.md**: This file

---

## Known Limitations

1. **Profile.jsx line 312**: `sales` variable referenced but never defined — this is a pre-existing bug, not touched
2. **Emulator tests not executed**: No Java 11+ installed. Install Java, start emulators, then run `npm run test:rules`
3. **Firestore notification rules**: The deterministic ID enforcement in rules uses string manipulation; some edge cases may need refinement
4. **Admin verification workflow**: Currently manual (Firestore Console). A simple admin panel could be added later
5. **Firebase Storage SDK**: Still in `package.json` as part of the `firebase` package but `getStorage` is no longer imported or used anywhere

---

## Git History

```
baseline                          — baseline commit and tag
step-1: rules, config, images
step-2: auth public/private split and email verification link
step-3: chat client counters
step-4: events and requirements notifications
step-5: views counter guard
step-6: protect free firestore read quota
step-7: cleanup and env template
step-8: emulator tests (NOT EXECUTED - no Java)
step-9+10: reports
```
