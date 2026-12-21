# SETUP_CHECKLIST.md — Acadkart Setup (Hinglish)

Ye checklist follow karo jab tum pehli baar Acadkart deploy karo. Sab kuch free Firebase Spark plan pe kaam karega.

---

## 1. Firebase Console Setup

1. **Firebase project create karo**: https://console.firebase.google.com
2. **Authentication enable karo**:
   - Auth → Sign-in method → **Email/Password** ON karo
   - Auth → Sign-in method → **Google** ON karo
   - Auth → Settings → Authorized domains mein apna domain add karo
3. **Firestore create karo**:
   - Firestore Database → Create database → Start in **production mode**
   - Region apni country ke paas choose karo (e.g., `asia-south1`)
4. **Firestore rules deploy karo**:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase deploy --only firestore:rules --project YOUR_PROJECT_ID
   ```
5. **Firebase config copy karo**:
   - Project Settings → General → Your apps → Web app add karo
   - Config values copy karo `.env` file mein (neeche dekho)

---

## 2. Cloudinary Setup (Free)

1. https://cloudinary.com pe jaake free account banao
2. **Upload Preset banao** (for listing images):
   - Settings → Upload → Add upload preset
   - **Signing Mode**: Unsigned
   - **Folder**: `acadkart/listings`
   - Preset name note karo (e.g., `acadkart_listings`)
3. **Verification Preset banao** (for college ID photos):
   - Settings → Upload → Add upload preset
   - **Signing Mode**: Unsigned
   - **Folder**: `acadkart/verification`
   - Access mode: `authenticated` (so random log nahi dikhe)
   - Preset name note karo (e.g., `acadkart_verification`)
4. Dashboard se **Cloud Name** copy karo

---

## 3. `.env` File Setup

Project root mein `.env` file banao (ya `.env.example` se copy karo):

```
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=acadkart_listings
VITE_CLOUDINARY_VERIFICATION_PRESET=acadkart_verification
```

> ⚠️ `.env` file kabhi git mein commit mat karo!

---

## 4. Migration Script (Existing Data)

Agar tumhare paas pehle se users hain Firestore mein (CommonJS script, kyunki `package.json` mein `"type": "module"` hai):

```bash
# Pehle firebase-admin install karo:
npm i -D firebase-admin

# Service account key download karo Firebase Console se:
# Project Settings → Service accounts → Generate new private key

# Dry-run (default — kuch write nahi hoga, sirf print hoga):
GOOGLE_APPLICATION_CREDENTIALS=path/to/service-account.json node scripts/migratePrivate.cjs

# Confirm karne ke baad apply karo:
GOOGLE_APPLICATION_CREDENTIALS=path/to/service-account.json node scripts/migratePrivate.cjs --apply
```

Ye `email`, `phone`, `collegeIdNo`, `referralCode`, `fullName`, aur `location` ko `users/{uid}/private/info` mein move karega aur baaki non-allowlisted keys ko public doc se delete karega.

---

## 5. Admin Setup

Kisi user ko admin banane ke liye, Firestore Console mein:

1. Collection `admins` create karo
2. Document add karo with **Document ID** = user ka UID
3. Ek field daalo: `role: "admin"`

Admin users verification requests approve/reject kar sakte hain.

---

## 6. Manual Verification Workflow

Jab ek user college ID submit karta hai:

1. `verificationRequests/{uid}` mein document create hota hai with `status: "pending"`
2. Admin Firestore Console mein jaake check kare imageUrl (Cloudinary link)
3. Admin `verificationRequests/{uid}.status` ko `"approved"` mein change kare
4. Phir `users/{uid}.verified` ko `true` set kare
5. User ko automatically update dikh jaayega (realtime listener hai)

---

## 7. Local Development

```bash
# Dependencies install karo
npm install

# Dev server start karo
npm run dev

# Build check karo
npm run build
```

### Emulators ke saath (optional, Java 11+ chahiye):

```bash
# .env mein add karo:
VITE_USE_EMULATORS=true

# Emulators start karo:
npx firebase emulators:start --only auth,firestore --project demo-acadkart

# Dusri terminal mein:
npm run dev
```

---

## 8. Deployment

```bash
npm run build
firebase deploy --project YOUR_PROJECT_ID
```

Ya hosting kisi bhi static host pe karo (Vercel, Netlify, etc.) — bas `dist/` folder deploy karo.

---

## 9. Email OTP Setup (Vercel Serverless + Brevo Free Tier)

Email OTP verification `/api/otp/send` aur `/api/otp/verify` Vercel serverless functions pe chalti hai (`firebase-admin` + Brevo REST API — Cloud Functions/Blaze plan ki zaroorat nahi):

1. **Brevo account banao (Free — 300 emails/day):**
   - https://brevo.com pe sign up karo
   - **Senders, Domains & Dedicated IPs → Senders** pe jaake apna single sender email verify karo
   - **SMTP & API → API Keys** se ek v3 API key generate karke copy karo (`BREVO_API_KEY`)
2. **Service account JSON ko Base64 encode karo** (NEVER commit JSON!):
   ```powershell
   # Windows PowerShell
   [Convert]::ToBase64String([IO.File]::ReadAllBytes("path\to\service-account.json"))
   ```
   ```bash
   # macOS / Linux
   base64 -w 0 path/to/service-account.json
   ```
3. **Random `OTP_PEPPER` generate karo (32+ bytes):**
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
4. **Vercel Dashboard → Settings → Environment Variables mein add karo** (NO `VITE_` prefix!):
   - `FIREBASE_SERVICE_ACCOUNT_BASE64`
   - `OTP_PEPPER`
   - `BREVO_API_KEY`
   - `MAIL_FROM_EMAIL` (Brevo verified sender email)
   - `MAIL_FROM_NAME` (e.g., `Acadkart`)
5. **Local testing (`vercel dev`):**
   - Sirf `npm run dev` (Vite) `/api` serve **nahi** karta.
   - Local API test karne ke liye `npx vercel dev` chalao (ya `.env` mein `VITE_API_BASE=https://your-deployed-app.vercel.app` set karo).

---

## 10. Approving Testimonials (Manual Moderation)

1. Firebase Console → **Firestore Database → Data → `testimonials`** open karo.
2. Har document mein `status: "pending"` hoga jab student review submit ya edit karega.
3. Approve karne se pehle check karo:
   - **Genuine experience** — realistic campus buy/sell/rent feedback
   - **No personal data** — koi phone number, email, hostel room, ya address text mein na ho
   - **No abuse / harassment** — respectful language
   - **No promotion / spam** — links ya ads na hon
4. Accept hone par `status` ko `"approved"` set karo (home page pe live ho jaayega). Spam/invalid reviews ko seedha delete karo.
5. Note: `firebase deploy --only firestore:rules,firestore:indexes` zaroor chalao taaki `status ASC + createdAt DESC` composite index active rahe.

---

## 11. Important Notes

- **Firebase Storage use NAHI** hota — sab images Cloudinary pe jaati hain
- **Cloud Functions use NAHI** hote — sab kuch client-side hai
- **EmailJS hataa diya** — ab Firebase Auth ka built-in email verification use hota hai
- **Supabase hataa diya** — dependency thi jo use nahi ho rahi thi
- Firestore read quota bachane ke liye sirf **60 newest listings** subscribe hote hain
- Baaki listings individually fetch hoti hain jab zaroorat ho

---

Done! 🎉 Ab tumhara Acadkart free plan pe securely chal raha hai.
