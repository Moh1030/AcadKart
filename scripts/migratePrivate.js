#!/usr/bin/env node
/**
 * migratePrivate.js — One-time migration script
 *
 * Moves private fields (email, phone, collegeIdNo, referralCode) from
 * users/{uid} to users/{uid}/private/info, and removes them from the
 * public document.
 *
 * Usage (from the human's own machine, NEVER commit the key):
 *   GOOGLE_APPLICATION_CREDENTIALS=path/to/service-account.json node scripts/migratePrivate.js
 */

const { initializeApp, cert, applicationDefault } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');

initializeApp({ credential: applicationDefault() });
const db = getFirestore();

const PRIVATE_KEYS = ['email', 'phone', 'collegeIdNo', 'referralCode'];

async function migrate() {
  const snap = await db.collection('users').get();
  let migrated = 0;
  let skipped = 0;

  for (const doc of snap.docs) {
    const data = doc.data();
    const privateData = {};
    const removeFields = {};
    let hasPrivate = false;

    for (const key of PRIVATE_KEYS) {
      if (data[key] !== undefined) {
        privateData[key] = data[key];
        removeFields[key] = FieldValue.delete();
        hasPrivate = true;
      }
    }

    if (!hasPrivate) {
      skipped++;
      continue;
    }

    const batch = db.batch();
    // Write private sub-doc
    batch.set(doc.ref.collection('private').doc('info'), privateData, { merge: true });
    // Remove private fields from public doc
    batch.update(doc.ref, removeFields);
    await batch.commit();
    migrated++;
    console.log(`✔ ${doc.id} migrated`);
  }

  console.log(`\nDone. Migrated: ${migrated}, Skipped (no private data): ${skipped}`);
}

migrate().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
