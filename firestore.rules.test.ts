/**
 * Hunkar 24 Firestore Security Rules Test Suite ("Dirty Dozen")
 * Run against the Firebase Emulator Suite after installing @firebase/rules-unit-testing.
 */
import { readFileSync } from 'node:fs';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, getDoc, getDocs, collection, query, where, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';

const PROJECT_ID = 'gen-lang-client-0802732225';
const ADMIN_EMAIL = 'dashrathsinghrathore9950301586@gmail.com';

async function runTests() {
  const testEnv: RulesTestEnvironment = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });

  const adminCtx = testEnv.authenticatedContext('admin-1', { email: ADMIN_EMAIL, email_verified: true });
  const spoofedAdminCtx = testEnv.authenticatedContext('spoof-1', { email: ADMIN_EMAIL, email_verified: false });
  const aliceCtx = testEnv.authenticatedContext('alice', { email: 'alice@example.com', email_verified: true });
  const bobCtx = testEnv.authenticatedContext('bob', { email: 'bob@example.com', email_verified: true });
  const guestCtx = testEnv.unauthenticatedContext();

  // Seed trusted state
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'articles', 'art-pub-1'), {
      id: 'art-pub-1', headline: 'Published Rajasthan News', slug: 'published-news',
      summary: 'Summary', content: 'Content body', category: 'rajasthan',
      mainImage: 'https://hunkar24.in/a.jpg', status: 'published', authorId: 'admin-1',
      views: 0, likesCount: 0, readingTimeMinutes: 2, tags: ['rajasthan'],
      createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'articles', 'art-draft-1'), {
      id: 'art-draft-1', headline: 'Draft Rajasthan News', slug: 'draft-news',
      summary: 'Draft', content: 'Draft body', category: 'rajasthan',
      mainImage: 'https://hunkar24.in/d.jpg', status: 'draft', authorId: 'admin-1',
      views: 0, likesCount: 0, readingTimeMinutes: 2, tags: ['draft'],
      createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'users', 'bob'), {
      uid: 'bob', displayName: 'Bob', email: 'bob@example.com',
      createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'submissions', 'sub-rejected-1'), {
      id: 'sub-rejected-1', ownerId: 'alice', headline: 'Rejected tip', description: 'Long enough description text',
      district: 'jaipur', tehsil: 'sanganer', imageUrls: [], submitterName: 'Alice',
      mobile: '9999999999', whatsapp: '9999999999', consentGiven: true, status: 'rejected',
      createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    });
  });

  // Positive checks
  await assertSucceeds(getDocs(query(collection(guestCtx.firestore(), 'articles'), where('status', '==', 'published'))));

  // 1. Shadow field injection
  await assertFails(setDoc(doc(adminCtx.firestore(), 'articles', 'art-shadow'), {
    id: 'art-shadow', headline: 'Valid Headline', slug: 'valid-slug',
    summary: 'S', content: 'C', category: 'rajasthan', mainImage: 'https://hunkar24.in/x.jpg',
    status: 'published', authorId: 'admin-1', views: 0, likesCount: 0, readingTimeMinutes: 1,
    tags: [], isAdminOverride: true, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  }));

  // 2. Spoofed unverified admin email
  await assertFails(setDoc(doc(spoofedAdminCtx.firestore(), 'articles', 'art-spoof'), {
    id: 'art-spoof', headline: 'Spoof Headline', slug: 'spoof-slug',
    summary: 'S', content: 'C', category: 'rajasthan', mainImage: 'https://hunkar24.in/x.jpg',
    status: 'published', authorId: 'spoof-1', views: 0, likesCount: 0, readingTimeMinutes: 1,
    tags: [], createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  }));

  // 3. Self-assigned admin role
  await assertFails(setDoc(doc(aliceCtx.firestore(), 'admins', 'alice'), {
    uid: 'alice', email: 'alice@example.com', createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  }));

  // 4. Draft exfiltration via unfiltered public list
  await assertFails(getDocs(collection(guestCtx.firestore(), 'articles')));

  // 5. Identity spoofing on submission
  await assertFails(setDoc(doc(aliceCtx.firestore(), 'submissions', 'sub-spoof'), {
    id: 'sub-spoof', ownerId: 'bob', headline: 'Spoofed tip', description: 'Valid description body',
    district: 'jaipur', tehsil: 'sanganer', imageUrls: [], submitterName: 'Alice',
    mobile: '9999999999', whatsapp: '9999999999', consentGiven: true, status: 'pending',
    createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  }));

  // 6. Cross-user PII read
  await assertFails(getDoc(doc(aliceCtx.firestore(), 'users', 'bob')));

  // 7. Status shortcutting on create
  await assertFails(setDoc(doc(aliceCtx.firestore(), 'submissions', 'sub-auto'), {
    id: 'sub-auto', ownerId: 'alice', headline: 'Auto approve tip', description: 'Valid description body',
    district: 'jaipur', tehsil: 'sanganer', imageUrls: [], submitterName: 'Alice',
    mobile: '9999999999', whatsapp: '9999999999', consentGiven: true, status: 'approved',
    createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  }));

  // 8. Terminal state reopen
  await assertFails(updateDoc(doc(aliceCtx.firestore(), 'submissions', 'sub-rejected-1'), {
    status: 'pending', updatedAt: serverTimestamp(),
  }));

  // 9. Client timestamp forgery
  await assertFails(setDoc(doc(adminCtx.firestore(), 'articles', 'art-time'), {
    id: 'art-time', headline: 'Time Forgery', slug: 'time-forgery',
    summary: 'S', content: 'C', category: 'rajasthan', mainImage: 'https://hunkar24.in/x.jpg',
    status: 'published', authorId: 'admin-1', views: 0, likesCount: 0, readingTimeMinutes: 1,
    tags: [], createdAt: new Date('2020-01-01T00:00:00Z'), updatedAt: new Date('2020-01-01T00:00:00Z'),
  }));

  // 10. ID poisoning
  await assertFails(setDoc(doc(adminCtx.firestore(), 'articles', 'bad$id!'), {
    id: 'bad$id!', headline: 'Bad ID', slug: 'bad-id',
    summary: 'S', content: 'C', category: 'rajasthan', mainImage: 'https://hunkar24.in/x.jpg',
    status: 'published', authorId: 'admin-1', views: 0, likesCount: 0, readingTimeMinutes: 1,
    tags: [], createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  }));

  // 11. Value poisoning on update
  await assertFails(updateDoc(doc(adminCtx.firestore(), 'articles', 'art-pub-1'), {
    headline: true, updatedAt: serverTimestamp(),
  }));

  // 12. Orphaned bookmark / draft article bookmark
  await assertFails(setDoc(doc(aliceCtx.firestore(), 'users', 'alice', 'bookmarks', 'art-draft-1'), {
    ownerId: 'alice', articleId: 'art-draft-1', createdAt: serverTimestamp(),
  }));

  // Ensure Bob cannot read Alice's submission
  await assertFails(getDoc(doc(bobCtx.firestore(), 'submissions', 'sub-rejected-1')));

  await testEnv.cleanup();
  console.log('All 12 security assertions passed.');
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
