#!/usr/bin/env node
/**
 * migratePrivate.cjs — One-time user-privacy migration script (CommonJS).
 *
 * Moves private fields (email, phone, collegeIdNo, referralCode, fullName, location)
 * from users/{uid} to users/{uid}/private/info, AND deletes any other non-allowlisted
 * keys from the public users/{uid} document.
 *
 * Prerequisites:
 *   npm i -D firebase-admin
 *
 * Usage (dry-run by default — prints planned changes without writing):
 *   GOOGLE_APPLICATION_CREDENTIALS=path/to/service-account.json node scripts/migratePrivate.cjs
 *
 * Apply writes:
 *   GOOGLE_APPLICATION_CREDENTIALS=path/to/service-account.json node scripts/migratePrivate.cjs --apply
 *
 * NEVER commit your service-account JSON key.
 */

const { initializeApp, applicationDefault } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');

const APPLY = process.argv.includes('--apply');

const PRIVATE_KEYS = ['email', 'phone', 'collegeIdNo', 'referralCode', 'fullName', 'location'];
// Admin-managed fields (verified, rating, ratingCount) are preserved on the public doc
const PUBLIC_ALLOWLIST = new Set([
  'id',
  'name',
  'college',
  'collegeState',
  'collegeCity',
  'avatarUrl',
  'joinedAt',
  'bio',
  'verified',
  'rating',
  'ratingCount',
]);

initializeApp({ credential: applicationDefault() });
const db = getFirestore();

async function migrate() {
  console.log(APPLY ? 'MODE: APPLY (writes enabled)\n' : 'MODE: DRY-RUN (no writes; pass --apply to execute)\n');

  const snap = await db.collection('users').get();
  let migrated = 0;
  let cleaned = 0;
  let skipped = 0;

  for (const doc of snap.docs) {
    const data = doc.data();
    const privateData = {};
    const removeFields = {};
    const movedKeys = [];
    const deletedUnknownKeys = [];

    for (const [key, value] of Object.entries(data)) {
      if (PRIVATE_KEYS.includes(key)) {
        privateData[key] = value;
        removeFields[key] = FieldValue.delete();
        movedKeys.push(key);
      } else if (!PUBLIC_ALLOWLIST.has(key)) {
        removeFields[key] = FieldValue.delete();
        deletedUnknownKeys.push(key);
      }
    }

    if (movedKeys.length === 0 && deletedUnknownKeys.length === 0) {
      skipped++;
      continue;
    }

    console.log(`User ${doc.id}:`);
    if (movedKeys.length > 0) console.log(`  move -> private/info: ${movedKeys.join(', ')}`);
    if (deletedUnknownKeys.length > 0) console.log(`  delete unknown public keys: ${deletedUnknownKeys.join(', ')}`);

    if (APPLY) {
      const batch = db.batch();
      if (movedKeys.length > 0) {
        batch.set(doc.ref.collection('private').doc('info'), privateData, { merge: true });
      }
      batch.update(doc.ref, removeFields);
      await batch.commit();
    }

    if (movedKeys.length > 0) migrated++;
    if (deletedUnknownKeys.length > 0) cleaned++;
  }

  console.log(
    `\nDone (${APPLY ? 'APPLIED' : 'DRY-RUN'}). Private migrated: ${migrated}, Unknown cleaned: ${cleaned}, Skipped: ${skipped}`
  );
}

migrate().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
