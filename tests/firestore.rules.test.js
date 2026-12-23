/**
 * Firestore Security Rules Tests
 *
 * Requires: firebase emulators running
 *   firebase emulators:start --only auth,firestore --project demo-acadkart
 *
 * Run:
 *   npm run test:rules
 */

import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} from '@firebase/rules-unit-testing';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { setDoc, doc, getDoc, getDocs, collection, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const PROJECT_ID = 'demo-acadkart';
const RULES_PATH = resolve(__dirname, '..', 'firestore.rules');

let testEnv;

async function setup() {
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: readFileSync(RULES_PATH, 'utf8'),
      host: 'localhost',
      port: 8080,
    },
  });
}

async function teardown() {
  if (testEnv) {
    await testEnv.cleanup();
  }
}

function authedDb(uid, opts = {}) {
  return testEnv.authenticatedContext(uid, {
    email_verified: opts.emailVerified ?? false,
    ...opts,
  }).firestore();
}

function unauthDb() {
  return testEnv.unauthenticatedContext().firestore();
}

// Helper: seed a user doc so userVerified() helper works in rules
async function seedVerifiedUser(uid) {
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'users', uid), {
      name: 'Test User',
      college: 'Test College',
      avatarUrl: '',
      verified: true,
      rating: 5,
      ratingCount: 0,
      joinedAt: Date.now(),
    });
  });
}

async function seedUnverifiedUser(uid) {
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'users', uid), {
      name: 'Unverified User',
      college: 'Test College',
      avatarUrl: '',
      verified: false,
      rating: 5,
      ratingCount: 0,
      joinedAt: Date.now(),
    });
  });
}

async function seedAdmin(uid) {
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'admins', uid), { role: 'admin' });
  });
}

async function seedListing(listingId, sellerId) {
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'listings', listingId), {
      sellerId,
      title: 'Test Listing',
      price: 100,
      views: 5,
      status: 'active',
      createdAt: Date.now(),
    });
  });
}

async function seedConversation(convId, buyerId, sellerId) {
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'conversations', convId), {
      buyerId,
      sellerId,
      listingId: 'listing1',
      lastMessage: '',
      lastMessageAt: Date.now(),
      unreadBuyer: 0,
      unreadSeller: 0,
    });
  });
}

async function seedRequirement(reqId, postedBy) {
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'requirements', reqId), {
      postedBy,
      title: 'Test Requirement',
      createdAt: Date.now(),
      status: 'open',
    });
  });
}

async function seedEvent(eventId, createdBy, attendees = []) {
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'events', eventId), {
      createdBy,
      title: 'Test Event',
      attendees,
      createdAt: Date.now(),
    });
  });
}

async function seedMessage(convId, msgId, senderId) {
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'conversations', convId, 'messages', msgId), {
      senderId,
      text: 'Hello',
      createdAt: Date.now(),
      seen: false,
      conversationId: convId,
    });
  });
}

// ────────────────────────────────────────────────────────────────────
// TESTS
// ────────────────────────────────────────────────────────────────────

async function runTests() {
  await setup();
  let passed = 0;
  let failed = 0;
  const failures = [];

  async function test(name, fn) {
    try {
      await testEnv.clearFirestore();
      await fn();
      passed++;
      console.log(`  ✔ ${name}`);
    } catch (err) {
      failed++;
      failures.push(name);
      console.error(`  ✘ ${name}`);
      console.error(`    ${err.message}`);
    }
  }

  // ── Test 1: User public doc allowlist & field restrictions ──────
  console.log('\n1. User public doc allowlist & field restrictions');

  await test('cannot set verified/rating/ratingCount/id via public create/update', async () => {
    const db = authedDb('user1', { emailVerified: true });
    await assertFails(setDoc(doc(db, 'users', 'user1'), {
      id: 'user1', name: 'Test', verified: true, rating: 5, ratingCount: 0, joinedAt: Date.now(),
    }));
    await seedVerifiedUser('user1');
    await assertFails(updateDoc(doc(db, 'users', 'user1'), { verified: false }));
    await assertFails(updateDoc(doc(db, 'users', 'user1'), { rating: 1 }));
    await assertFails(updateDoc(doc(db, 'users', 'user1'), { ratingCount: 99 }));
    await assertFails(updateDoc(doc(db, 'users', 'user1'), { id: 'spoofed' }));
  });

  await test('cannot create or update public doc with private or unknown keys', async () => {
    const db = authedDb('user1', { emailVerified: true });
    for (const badField of [
      { email: 'a@b.com' },
      { phone: '9999999999' },
      { collegeIdNo: 'ID123' },
      { referralCode: 'REF' },
      { fullName: 'Full Legal Name' },
      { location: { lat: 28.5, lng: 77.2 } },
      { unknownSecret: 'oops' },
    ]) {
      await assertFails(setDoc(doc(db, 'users', 'user1'), {
        id: 'user1', name: 'Test', college: 'X', joinedAt: Date.now(), ...badField,
      }));
    }
    await seedVerifiedUser('user1');
    for (const badField of [
      { email: 'a@b.com' },
      { phone: '9999999999' },
      { collegeIdNo: 'ID123' },
      { referralCode: 'REF' },
      { fullName: 'Full Legal Name' },
      { location: { lat: 28.5, lng: 77.2 } },
      { unknownSecret: 'oops' },
    ]) {
      await assertFails(updateDoc(doc(db, 'users', 'user1'), badField));
    }
  });

  await test('can update name/college/avatarUrl/bio on own public doc', async () => {
    await seedVerifiedUser('user1');
    const db = authedDb('user1', { emailVerified: true });
    await assertSucceeds(updateDoc(doc(db, 'users', 'user1'), {
      name: 'New Name', college: 'New College', avatarUrl: 'https://example.com/avatar.jpg', bio: 'CS junior',
    }));
  });

  // ── Test 2: Users collection list vs get ─────────────────────────
  console.log('\n2. Users collection access');

  await test('nobody can list users collection', async () => {
    await seedVerifiedUser('user1');
    const db = unauthDb();
    await assertFails(getDocs(collection(db, 'users')));
  });

  await test('signed-out cannot get users/{uid}; signed-in can read other public doc', async () => {
    await seedVerifiedUser('user1');
    await assertFails(getDoc(doc(unauthDb(), 'users', 'user1')));
    const otherDb = authedDb('user2', { emailVerified: true });
    await assertSucceeds(getDoc(doc(otherDb, 'users', 'user1')));
  });

  // ── Test 3: Private subcollection ────────────────────────────────
  console.log('\n3. Private subcollection access');

  await test('only owner or admin can read private info; other user denied', async () => {
    await seedVerifiedUser('user1');
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'users', 'user1', 'private', 'info'), {
        email: 'test@test.com', phone: '123', fullName: 'Full Name', location: { label: 'Campus' },
      });
    });
    const ownerDb = authedDb('user1', { emailVerified: true });
    await assertSucceeds(getDoc(doc(ownerDb, 'users', 'user1', 'private', 'info')));
    const otherDb = authedDb('user2', { emailVerified: true });
    await assertFails(getDoc(doc(otherDb, 'users', 'user1', 'private', 'info')));
  });

  await test('admin can read private info', async () => {
    await seedVerifiedUser('user1');
    await seedAdmin('admin1');
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'users', 'user1', 'private', 'info'), { email: 'test@test.com' });
    });
    const adminDb = authedDb('admin1', { emailVerified: true });
    await assertSucceeds(getDoc(doc(adminDb, 'users', 'user1', 'private', 'info')));
  });

  await test('owner can write all 6 private keys; other user cannot write private info', async () => {
    await seedVerifiedUser('user1');
    const ownerDb = authedDb('user1', { emailVerified: true });
    await assertSucceeds(setDoc(doc(ownerDb, 'users', 'user1', 'private', 'info'), {
      email: 'a@b.com',
      phone: '123',
      collegeIdNo: 'X',
      referralCode: 'R',
      fullName: 'Full Legal Name',
      location: { label: 'MNIT Jaipur', lat: 26.864, lng: 75.811 },
    }));
    const otherDb = authedDb('user2', { emailVerified: true });
    await assertFails(setDoc(doc(otherDb, 'users', 'user1', 'private', 'info'), { phone: '000' }));
    await assertFails(updateDoc(doc(otherDb, 'users', 'user1', 'private', 'info'), { phone: '000' }));
  });

  // ── Test 4: Verified-only creates ────────────────────────────────
  console.log('\n4. Verified-only creation');

  await test('unverified user cannot create listing', async () => {
    await seedUnverifiedUser('user1');
    const db = authedDb('user1', { emailVerified: true });
    await assertFails(setDoc(doc(db, 'listings', 'l1'), {
      sellerId: 'user1', title: 'Test', price: 100, views: 0, status: 'active', createdAt: Date.now(),
    }));
  });

  await test('unverified email cannot create listing even if users.verified=true', async () => {
    await seedVerifiedUser('user1');
    const db = authedDb('user1', { emailVerified: false });
    await assertFails(setDoc(doc(db, 'listings', 'l1'), {
      sellerId: 'user1', title: 'Test', price: 100, views: 0, status: 'active', createdAt: Date.now(),
    }));
  });

  await test('verified user can create listing', async () => {
    await seedVerifiedUser('user1');
    const db = authedDb('user1', { emailVerified: true });
    await assertSucceeds(setDoc(doc(db, 'listings', 'l1'), {
      sellerId: 'user1',
      sellerCollege: 'Test College',
      sellerCollegeState: 'Bihar',
      sellerCollegeCity: 'Patna',
      areaKey: 'bihar__patna',
      title: 'Test',
      price: 100,
      views: 0,
      status: 'active',
      createdAt: Date.now(),
    }));
  });

  await test('verified user cannot create listing claiming another college', async () => {
    await seedVerifiedUser('user1');
    const db = authedDb('user1', { emailVerified: true });
    await assertFails(setDoc(doc(db, 'listings', 'l1'), {
      sellerId: 'user1',
      sellerCollege: 'Other College',
      title: 'Test',
      price: 100,
      views: 0,
      status: 'active',
      createdAt: Date.now(),
    }));
  });

  await test('owner can update listing when sellerCollege matches profile', async () => {
    await seedVerifiedUser('seller1');
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'listings', 'l1'), {
        sellerId: 'seller1',
        sellerCollege: 'Test College',
        title: 'Test',
        price: 100,
        views: 0,
        status: 'active',
        createdAt: Date.now(),
      });
    });
    const db = authedDb('seller1', { emailVerified: true });
    await assertSucceeds(updateDoc(doc(db, 'listings', 'l1'), {
      title: 'Updated Title',
      sellerCollege: 'Test College',
    }));
  });

  await test('owner cannot update listing to claim another college', async () => {
    await seedVerifiedUser('seller1');
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'listings', 'l1'), {
        sellerId: 'seller1',
        sellerCollege: 'Test College',
        title: 'Test',
        price: 100,
        views: 0,
        status: 'active',
        createdAt: Date.now(),
      });
    });
    const db = authedDb('seller1', { emailVerified: true });
    await assertFails(updateDoc(doc(db, 'listings', 'l1'), {
      sellerCollege: 'Spoofed College',
    }));
  });

  // ── Test 5: Listing views ────────────────────────────────────────
  console.log('\n5. Listing views rules');

  await test('listing create requires views==0 and numeric price', async () => {
    await seedVerifiedUser('user1');
    const db = authedDb('user1', { emailVerified: true });
    await assertFails(setDoc(doc(db, 'listings', 'l1'), {
      sellerId: 'user1', title: 'Test', price: 100, views: 5, status: 'active', createdAt: Date.now(),
    }));
  });

  await test('non-owner can increment views by exactly 1', async () => {
    await seedListing('l1', 'seller1');
    await seedVerifiedUser('viewer1');
    const db = authedDb('viewer1', { emailVerified: true });
    await assertSucceeds(updateDoc(doc(db, 'listings', 'l1'), { views: 6 }));
  });

  await test('non-owner cannot increment views by more than 1', async () => {
    await seedListing('l1', 'seller1');
    await seedVerifiedUser('viewer1');
    const db = authedDb('viewer1', { emailVerified: true });
    await assertFails(updateDoc(doc(db, 'listings', 'l1'), { views: 10 }));
  });

  await test('owner cannot change views', async () => {
    await seedListing('l1', 'seller1');
    await seedVerifiedUser('seller1');
    const db = authedDb('seller1', { emailVerified: true });
    await assertFails(updateDoc(doc(db, 'listings', 'l1'), { views: 100 }));
  });

  // ── Test 6: Conversation create ──────────────────────────────────
  console.log('\n6. Conversation create rules');

  await test('conversation create requires matching listing seller', async () => {
    await seedVerifiedUser('buyer1');
    await seedListing('listing1', 'seller1');
    const db = authedDb('buyer1', { emailVerified: true });
    // Correct seller
    await assertSucceeds(setDoc(doc(db, 'conversations', 'conv1'), {
      buyerId: 'buyer1', sellerId: 'seller1', listingId: 'listing1',
      lastMessage: '', lastMessageAt: Date.now(), unreadBuyer: 0, unreadSeller: 0,
    }));
  });

  await test('conversation denied when sellerId mismatches listing seller', async () => {
    await seedVerifiedUser('buyer1');
    await seedListing('listing1', 'seller1');
    const db = authedDb('buyer1', { emailVerified: true });
    await assertFails(setDoc(doc(db, 'conversations', 'conv2'), {
      buyerId: 'buyer1', sellerId: 'wrongSeller', listingId: 'listing1',
      lastMessage: '', lastMessageAt: Date.now(), unreadBuyer: 0, unreadSeller: 0,
    }));
  });

  await test('requirement chat allowed when sellerId matches postedBy', async () => {
    await seedVerifiedUser('buyer1');
    await seedRequirement('req1', 'poster1');
    const db = authedDb('buyer1', { emailVerified: true });
    await assertSucceeds(setDoc(doc(db, 'conversations', 'conv3'), {
      buyerId: 'buyer1', sellerId: 'poster1', listingId: 'req_req1',
      lastMessage: '', lastMessageAt: Date.now(), unreadBuyer: 0, unreadSeller: 0,
    }));
  });

  // ── Test 7: Messages access ──────────────────────────────────────
  console.log('\n7. Messages access');

  await test('non-participant cannot read messages', async () => {
    await seedConversation('conv1', 'buyer1', 'seller1');
    await seedMessage('conv1', 'msg1', 'buyer1');
    const db = authedDb('outsider', { emailVerified: true });
    await assertFails(getDoc(doc(db, 'conversations', 'conv1', 'messages', 'msg1')));
  });

  await test('participant can send message with valid fields', async () => {
    await seedConversation('conv1', 'buyer1', 'seller1');
    const db = authedDb('buyer1', { emailVerified: true });
    await assertSucceeds(setDoc(doc(db, 'conversations', 'conv1', 'messages', 'msg2'), {
      senderId: 'buyer1', text: 'Hello world', createdAt: Date.now(), seen: false, conversationId: 'conv1',
    }));
  });

  await test('receiver can flip seen to true', async () => {
    await seedConversation('conv1', 'buyer1', 'seller1');
    await seedMessage('conv1', 'msg1', 'buyer1');
    const db = authedDb('seller1', { emailVerified: true });
    await assertSucceeds(updateDoc(doc(db, 'conversations', 'conv1', 'messages', 'msg1'), { seen: true }));
  });

  await test('sender cannot flip own message seen', async () => {
    await seedConversation('conv1', 'buyer1', 'seller1');
    await seedMessage('conv1', 'msg1', 'buyer1');
    const db = authedDb('buyer1', { emailVerified: true });
    await assertFails(updateDoc(doc(db, 'conversations', 'conv1', 'messages', 'msg1'), { seen: true }));
  });

  // ── Test 8: Events attendees ─────────────────────────────────────
  console.log('\n8. Events attendees');

  await test('creator can edit event', async () => {
    await seedEvent('evt1', 'creator1', ['creator1']);
    await seedVerifiedUser('creator1');
    const db = authedDb('creator1', { emailVerified: true });
    await assertSucceeds(updateDoc(doc(db, 'events', 'evt1'), { title: 'Updated' }));
  });

  await test('another user can add own uid to attendees', async () => {
    await seedEvent('evt1', 'creator1', ['creator1']);
    const db = authedDb('user2', { emailVerified: true });
    await assertSucceeds(updateDoc(doc(db, 'events', 'evt1'), { attendees: ['creator1', 'user2'] }));
  });

  await test('another user cannot change title', async () => {
    await seedEvent('evt1', 'creator1', ['creator1']);
    const db = authedDb('user2', { emailVerified: true });
    await assertFails(updateDoc(doc(db, 'events', 'evt1'), { title: 'Hacked', attendees: ['creator1', 'user2'] }));
  });

  // ── Test 9: Notifications ────────────────────────────────────────
  console.log('\n9. Notifications');

  await test('notification with correct ID and keys succeeds', async () => {
    const db = authedDb('sender1', { emailVerified: true });
    await assertSucceeds(setDoc(doc(db, 'notifications', 'rsvp_evt1_sender1'), {
      userId: 'recipient1', fromUserId: 'sender1', type: 'rsvp',
      title: 'New RSVP', body: 'Test attending', read: false, createdAt: Date.now(),
    }));
  });

  await test('duplicate notification create fails', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'notifications', 'rsvp_evt1_sender1'), {
        userId: 'recipient1', fromUserId: 'sender1', type: 'rsvp',
        title: 'New RSVP', body: 'Test', read: false, createdAt: Date.now(),
      });
    });
    const db = authedDb('sender1', { emailVerified: true });
    // setDoc without merge on existing doc should fail since create is denied (doc exists)
    // and update requires being the recipient
    await assertFails(setDoc(doc(db, 'notifications', 'rsvp_evt1_sender1'), {
      userId: 'recipient1', fromUserId: 'sender1', type: 'rsvp',
      title: 'New RSVP', body: 'Test', read: false, createdAt: Date.now(),
    }));
  });

  await test('recipient can flip read', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'notifications', 'rsvp_evt1_sender1'), {
        userId: 'recipient1', fromUserId: 'sender1', type: 'rsvp',
        title: 'New RSVP', body: 'Test', read: false, createdAt: Date.now(),
      });
    });
    const db = authedDb('recipient1', { emailVerified: true });
    await assertSucceeds(updateDoc(doc(db, 'notifications', 'rsvp_evt1_sender1'), { read: true }));
  });

  // ── Test 10: Verification requests ───────────────────────────────
  console.log('\n10. Verification requests');

  await test('owner with verified email can create with pending status', async () => {
    await seedVerifiedUser('user1'); // needed for user doc existence but rules check emailVerified token
    const db = authedDb('user1', { emailVerified: true });
    await assertSucceeds(setDoc(doc(db, 'verificationRequests', 'user1'), {
      status: 'pending', submittedAt: serverTimestamp(), userId: 'user1', collegeId: 'X', imageUrl: 'https://example.com/img.jpg',
    }));
  });

  await test('owner with email_verified=false cannot create verification request', async () => {
    const db = authedDb('user1', { emailVerified: false });
    await assertFails(setDoc(doc(db, 'verificationRequests', 'user1'), {
      status: 'pending', submittedAt: serverTimestamp(), userId: 'user1', collegeId: '2024CS001', imageUrl: 'https://example.com/img.jpg',
    }));
  });

  await test('another user cannot create or read someone else verification request', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'verificationRequests', 'user1'), {
        status: 'pending', submittedAt: new Date(), userId: 'user1', collegeId: '2024CS001', imageUrl: 'https://example.com/img.jpg',
      });
    });
    const otherDb = authedDb('user2', { emailVerified: true });
    await assertFails(getDoc(doc(otherDb, 'verificationRequests', 'user1')));
    await assertFails(setDoc(doc(otherDb, 'verificationRequests', 'user3'), {
      status: 'pending', submittedAt: serverTimestamp(), userId: 'user2', collegeId: '2024CS002', imageUrl: 'https://example.com/img2.jpg',
    }));
  });

  await test('owner cannot create verification request with approved status', async () => {
    const db = authedDb('user1', { emailVerified: true });
    await assertFails(setDoc(doc(db, 'verificationRequests', 'user1'), {
      status: 'approved', submittedAt: serverTimestamp(), userId: 'user1', collegeId: '2024CS001', imageUrl: 'https://example.com/img.jpg',
    }));
  });

  await test('owner cannot update a pending verification request', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'verificationRequests', 'user1'), {
        status: 'pending', submittedAt: new Date(), userId: 'user1', collegeId: '2024CS001', imageUrl: 'https://example.com/img.jpg',
      });
    });
    const db = authedDb('user1', { emailVerified: true });
    await assertFails(updateDoc(doc(db, 'verificationRequests', 'user1'), {
      status: 'pending', collegeId: '2024CS002', imageUrl: 'https://example.com/new.jpg', submittedAt: serverTimestamp(),
    }));
    await assertFails(updateDoc(doc(db, 'verificationRequests', 'user1'), { status: 'approved' }));
  });

  await test('owner can resubmit a rejected request but cannot change userId', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'verificationRequests', 'user1'), {
        status: 'rejected', submittedAt: new Date(), userId: 'user1', collegeId: '2024CS001', imageUrl: 'https://example.com/old.jpg',
      });
    });
    const db = authedDb('user1', { emailVerified: true });
    await assertFails(updateDoc(doc(db, 'verificationRequests', 'user1'), {
      userId: 'otherUser', status: 'pending', collegeId: '2024CS001', imageUrl: 'https://example.com/new.jpg', submittedAt: serverTimestamp(),
    }));
    await assertSucceeds(updateDoc(doc(db, 'verificationRequests', 'user1'), {
      status: 'pending', collegeId: '2024CS001', imageUrl: 'https://example.com/new.jpg', submittedAt: serverTimestamp(),
    }));
  });

  await test('admin can update verification request', async () => {
    await seedAdmin('admin1');
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'verificationRequests', 'user1'), {
        status: 'pending', submittedAt: new Date(), userId: 'user1',
      });
    });
    const adminDb = authedDb('admin1', { emailVerified: true });
    await assertSucceeds(updateDoc(doc(adminDb, 'verificationRequests', 'user1'), { status: 'approved' }));
  });

  // ── Test 11: Reports ─────────────────────────────────────────────
  console.log('\n11. Reports');

  await test('reporterId must equal uid', async () => {
    const db = authedDb('user1', { emailVerified: true });
    await assertSucceeds(setDoc(doc(db, 'reports', 'r1'), {
      reporterId: 'user1', reportedUserId: 'user2', reason: 'spam', createdAt: Date.now(),
    }));
  });

  await test('cannot create report with wrong reporterId', async () => {
    const db = authedDb('user1', { emailVerified: true });
    await assertFails(setDoc(doc(db, 'reports', 'r2'), {
      reporterId: 'someone_else', reportedUserId: 'user2', reason: 'spam', createdAt: Date.now(),
    }));
  });

  await test('no update/delete on reports', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'reports', 'r1'), {
        reporterId: 'user1', reportedUserId: 'user2', reason: 'spam', createdAt: Date.now(),
      });
    });
    const db = authedDb('user1', { emailVerified: true });
    await assertFails(updateDoc(doc(db, 'reports', 'r1'), { reason: 'updated' }));
    await assertFails(deleteDoc(doc(db, 'reports', 'r1')));
  });

  // ── Test 12: Catch-all deny ──────────────────────────────────────
  console.log('\n12. Catch-all deny (otpCodes, mail, colleges)');

  await test('otpCodes denied', async () => {
    const db = authedDb('user1', { emailVerified: true });
    await assertFails(setDoc(doc(db, 'otpCodes', 'user1'), { code: '123456' }));
  });

  await test('mail collection denied', async () => {
    const db = authedDb('user1', { emailVerified: true });
    await assertFails(setDoc(doc(db, 'mail', 'mail1'), { to: 'test@test.com' }));
  });

  await test('colleges collection denied', async () => {
    const db = authedDb('user1', { emailVerified: true });
    await assertFails(setDoc(doc(db, 'colleges', 'col1'), { name: 'Test' }));
  });

  // ── Test 13: Rent listing field validation ───────────────────────
  console.log('\n13. Rent listing validation');

  await test('verified owner can create rent listing with valid fields', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'users', 'rentSeller'), { verified: true });
    });
    const db = authedDb('rentSeller', { emailVerified: true });
    await assertSucceeds(setDoc(doc(db, 'listings', 'rent1'), {
      sellerId: 'rentSeller', views: 0, price: 150,
      listingType: 'rent', rentPeriod: 'week', deposit: 500,
    }));
  });

  await test('invalid listingType rejected', async () => {
    const db = authedDb('rentSeller', { emailVerified: true });
    await assertFails(setDoc(doc(db, 'listings', 'rentBad1'), {
      sellerId: 'rentSeller', views: 0, price: 150, listingType: 'lease',
    }));
  });

  await test('invalid rentPeriod rejected', async () => {
    const db = authedDb('rentSeller', { emailVerified: true });
    await assertFails(setDoc(doc(db, 'listings', 'rentBad2'), {
      sellerId: 'rentSeller', views: 0, price: 150, listingType: 'rent', rentPeriod: 'decade',
    }));
  });

  await test('negative deposit rejected', async () => {
    const db = authedDb('rentSeller', { emailVerified: true });
    await assertFails(setDoc(doc(db, 'listings', 'rentBad3'), {
      sellerId: 'rentSeller', views: 0, price: 150, listingType: 'rent', rentPeriod: 'month', deposit: -10,
    }));
  });

  // ── Test 14: Email OTPs server-only ──────────────────────────────
  console.log('\n14. Email OTPs (server-only)');

  await test('signed-in clients cannot read or write emailOtps', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'emailOtps', 'user1'), {
        hash: 'deadbeef', expiresAt: Date.now() + 600000, attempts: 0,
      });
    });
    const db = authedDb('user1', { emailVerified: true });
    await assertFails(getDoc(doc(db, 'emailOtps', 'user1')));
    await assertFails(setDoc(doc(db, 'emailOtps', 'user1'), { hash: 'hacked' }));
    await assertFails(updateDoc(doc(db, 'emailOtps', 'user1'), { attempts: 0 }));
    await assertFails(deleteDoc(doc(db, 'emailOtps', 'user1')));
  });

  // ── Test 15: Testimonials rules ──────────────────────────────────
  console.log('\n15. Testimonials');

  await test('signed-out can read only approved testimonials', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'testimonials', 'uApproved'), {
        userId: 'uApproved', name: 'A', avatarUrl: '', college: 'C', verified: true,
        rating: 5, text: 'Really helpful campus marketplace for buying textbooks.',
        role: 'bought', status: 'approved', createdAt: new Date(),
      });
      await setDoc(doc(ctx.firestore(), 'testimonials', 'uPending'), {
        userId: 'uPending', name: 'B', avatarUrl: '', college: 'C', verified: true,
        rating: 4, text: 'Pending review that guests must not be able to read.',
        role: 'sold', status: 'pending', createdAt: new Date(),
      });
    });
    await assertSucceeds(getDoc(doc(unauthDb(), 'testimonials', 'uApproved')));
    await assertFails(getDoc(doc(unauthDb(), 'testimonials', 'uPending')));
    const otherDb = authedDb('uOther', { emailVerified: true });
    await assertFails(getDoc(doc(otherDb, 'testimonials', 'uPending')));
  });

  await test('verified user can create one pending testimonial matching own profile', async () => {
    await seedVerifiedUser('tUser');
    const db = authedDb('tUser', { emailVerified: true });
    await assertSucceeds(setDoc(doc(db, 'testimonials', 'tUser'), {
      userId: 'tUser', name: 'Test User', avatarUrl: '', college: 'Test College', verified: true,
      rating: 5, text: 'Bought my third-semester notes safely near the library.',
      role: 'bought', status: 'pending', createdAt: serverTimestamp(),
    }));
  });

  await test('user cannot self-approve or spoof name/college on testimonial', async () => {
    await seedVerifiedUser('tUser2');
    const db = authedDb('tUser2', { emailVerified: true });
    await assertFails(setDoc(doc(db, 'testimonials', 'tUser2'), {
      userId: 'tUser2', name: 'Test User', avatarUrl: '', college: 'Test College', verified: true,
      rating: 5, text: 'Trying to self-approve my own campus review here.',
      role: 'sold', status: 'approved', createdAt: serverTimestamp(),
    }));
    await assertFails(setDoc(doc(db, 'testimonials', 'tUser2'), {
      userId: 'tUser2', name: 'Fake Name', avatarUrl: '', college: 'Test College', verified: true,
      rating: 5, text: 'Trying to spoof someone else name on this review.',
      role: 'sold', status: 'pending', createdAt: serverTimestamp(),
    }));
    await assertFails(setDoc(doc(db, 'testimonials', 'tUser2'), {
      userId: 'tUser2', name: 'Test User', avatarUrl: '', college: 'Spoofed College', verified: true,
      rating: 5, text: 'Trying to spoof my college name on this review.',
      role: 'sold', status: 'pending', createdAt: serverTimestamp(),
    }));
  });

  await test('owner edit resets status to pending and admin can approve', async () => {
    await seedVerifiedUser('tUser3');
    await seedAdmin('adminT');
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'testimonials', 'tUser3'), {
        userId: 'tUser3', name: 'Test User', avatarUrl: '', college: 'Test College', verified: true,
        rating: 4, text: 'Great experience renting a lab coat before exams.',
        role: 'rented', status: 'approved', createdAt: new Date(),
      });
    });
    const ownerDb = authedDb('tUser3', { emailVerified: true });
    await assertFails(updateDoc(doc(ownerDb, 'testimonials', 'tUser3'), {
      rating: 5, text: 'Trying to stay approved while editing review text.', role: 'rented', status: 'approved',
    }));
    await assertSucceeds(updateDoc(doc(ownerDb, 'testimonials', 'tUser3'), {
      rating: 5, text: 'Updated review text after renting my lab coat smoothly.', role: 'rented', status: 'pending',
    }));
    const adminDb = authedDb('adminT', { emailVerified: true });
    await assertSucceeds(updateDoc(doc(adminDb, 'testimonials', 'tUser3'), { status: 'approved' }));
  });

  // ── Summary ──────────────────────────────────────────────────────
  console.log(`\n${'─'.repeat(50)}`);
  console.log(`Results: ${passed} passed, ${failed} failed`);
  if (failures.length > 0) {
    console.log('Failed tests:');
    failures.forEach((f) => console.log(`  - ${f}`));
  }

  await teardown();
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch((err) => {
  console.error('Test suite error:', err);
  process.exit(1);
});
