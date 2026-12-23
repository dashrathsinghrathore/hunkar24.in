import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  Firestore,
  Unsubscribe,
} from 'firebase/firestore';
import {
  getStorage,
  ref as storageRef,
  uploadBytes,
  getDownloadURL,
  FirebaseStorage,
} from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  Article,
  BreakingNewsItem,
  AdvertisementCampaign,
  PublicNewsSubmission,
  BusinessPromotionRequest,
  CategoryItem,
  VideoNewsItem,
  PhotoGalleryAlbum,
} from '../types';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'dashrathsinghrathore9950301586@gmail.com';

const app: FirebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const db: Firestore = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const storage: FirebaseStorage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup connectivity check (runs once on boot)
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
if (typeof window !== 'undefined') {
  void testConnection();
}

// Sanitize document IDs to match blueprint & rules regex ^[a-zA-Z0-9_\-]+$ (<= 128 chars)
export function toSafeDocId(rawId: string, fallbackPrefix = 'doc'): string {
  const cleaned = String(rawId || '')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 128);
  return cleaned.length > 0 ? cleaned : `${fallbackPrefix}-${Date.now()}`;
}

function clampStr(value: unknown, maxLen: number, fallback = ''): string {
  const str = typeof value === 'string' ? value : fallback;
  return str.slice(0, maxLen);
}

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

function mapDocToArticle(docId: string, data: Record<string, any>): Article {
  return {
    id: String(data.id || docId),
    headline: String(data.headline || ''),
    slug: String(data.slug || docId),
    summary: String(data.summary || ''),
    content: String(data.content || ''),
    category: String(data.category || 'rajasthan'),
    district: data.district ? String(data.district) : undefined,
    tehsil: data.tehsil ? String(data.tehsil) : undefined,
    village: data.village ? String(data.village) : undefined,
    mainImage: String(data.mainImage || ''),
    imageCaption: data.imageCaption ? String(data.imageCaption) : undefined,
    imageSource: data.imageSource ? String(data.imageSource) : undefined,
    imageAlt: data.imageAlt ? String(data.imageAlt) : undefined,
    reporterName: '',
    status: (['published', 'draft', 'scheduled'].includes(data.status) ? data.status : 'published') as Article['status'],
    publishedAt: timestampToIso(data.publishedAt || data.createdAt),
    updatedAt: timestampToIso(data.updatedAt),
    views: Number(data.views || 0),
    likesCount: Number(data.likesCount || 0),
    readingTimeMinutes: Number(data.readingTimeMinutes || 3),
    isBreaking: Boolean(data.isBreaking),
    isHero: Boolean(data.isHero),
    isExclusive: Boolean(data.isExclusive),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    galleryImages: Array.isArray(data.galleryImages) ? data.galleryImages.map(String) : [],
    videoUrl: data.videoUrl ? String(data.videoUrl) : undefined,
    sourceName: data.sourceName ? String(data.sourceName) : undefined,
    sourceUrl: data.sourceUrl ? String(data.sourceUrl) : undefined,
  };
}

function mapDocToBreaking(docId: string, data: Record<string, any>): BreakingNewsItem {
  return {
    id: String(data.id || docId),
    text: String(data.text || ''),
    category: data.category ? String(data.category) : undefined,
    linkArticleId: data.linkArticleId ? String(data.linkArticleId) : undefined,
    linkUrl: data.linkUrl ? String(data.linkUrl) : undefined,
    isActive: Boolean(data.isActive),
    priority: Number(data.priority || 1),
    createdAt: timestampToIso(data.createdAt),
  };
}

function mapDocToAd(docId: string, data: Record<string, any>): AdvertisementCampaign {
  return {
    id: String(data.id || docId),
    campaignTitle: String(data.campaignTitle || ''),
    advertiserName: String(data.advertiserName || ''),
    placement: (data.placement || 'homepage_top') as AdvertisementCampaign['placement'],
    imageUrl: String(data.imageUrl || ''),
    logoUrl: data.logoUrl ? String(data.logoUrl) : undefined,
    targetUrl: String(data.targetUrl || ''),
    desktopVisible: Boolean(data.desktopVisible),
    mobileVisible: Boolean(data.mobileVisible),
    impressions: Number(data.impressions || 0),
    clicks: Number(data.clicks || 0),
    status: (data.status || 'active') as AdvertisementCampaign['status'],
    startDate: String(data.startDate || ''),
    endDate: String(data.endDate || ''),
    pricingInr: Number(data.pricingInr || 0),
    approved: Boolean(data.approved),
    createdByAdmin: Boolean(data.createdByAdmin),
    isDemo: false,
  };
}

// ==================== AUTH & PROFILE ====================

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  await upsertUserProfile(result.user);
  return result.user;
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}

export async function isUserAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', toSafeDocId(user.uid, 'uid')));
    return snap.exists();
  } catch (error) {
    console.warn('[Firestore] Admin check skipped:', error);
    return false;
  }
}

export async function upsertUserProfile(user: User): Promise<void> {
  if (!user.emailVerified) return;
  const safeUid = toSafeDocId(user.uid, 'usr');
  const docRef = doc(db, 'users', safeUid);
  const path = `users/${safeUid}`;
  try {
    const existingSnap = await getDoc(docRef);
    const displayName = clampStr(user.displayName || user.email?.split('@')[0] || 'Reader', 120, 'Reader');
    const email = clampStr(user.email || '', 254);
    const photoUrl = clampStr(user.photoURL || '', 2048);

    if (existingSnap.exists()) {
      await updateDoc(docRef, {
        displayName,
        email,
        ...(photoUrl ? { photoUrl } : {}),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        uid: safeUid,
        displayName,
        email,
        ...(photoUrl ? { photoUrl } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ==================== FIREBASE STORAGE UPLOAD ====================

export async function uploadMediaToFirebaseStorage(
  file: Blob | File,
  folder: 'images' | 'videos' | 'thumbnails' | 'backups' = 'images',
  filename?: string,
  contentType?: string
): Promise<{ success: boolean; url?: string; path?: string; error?: string }> {
  try {
    const rawName = filename || (file instanceof File ? file.name : `media-${Date.now()}`);
    const cleanName = rawName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 60);
    const storagePath = `hunkar24/${folder}/${Date.now()}_${cleanName}`;
    const fileRef = storageRef(storage, storagePath);
    const resolvedType = contentType || (file instanceof File ? file.type : undefined);
    const uploadResult = await uploadBytes(
      fileRef,
      file,
      resolvedType ? { contentType: resolvedType } : undefined
    );
    const downloadUrl = await getDownloadURL(uploadResult.ref);
    return {
      success: true,
      url: downloadUrl,
      path: storagePath,
    };
  } catch (err: any) {
    console.warn('[Firebase Storage] Upload notice:', err?.message);
    return {
      success: false,
      error: err?.message || 'Firebase Storage अपलोड विफल रहा',
    };
  }
}

// ==================== REAL-TIME LIVE SUBSCRIPTIONS (BOUNDED & SCOPED) ====================

export function subscribePublishedArticles(onData: (articles: Article[]) => void): Unsubscribe {
  const path = 'articles';
  const q = query(collection(db, path), where('status', '==', 'published'), limit(80));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => mapDocToArticle(d.id, d.data()));
      list.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
      onData(list);
    },
    (error) => {
      console.warn('[Firestore Live] articles listener error:', error.message);
    }
  );
}

export function subscribeActiveBreaking(onData: (items: BreakingNewsItem[]) => void): Unsubscribe {
  const path = 'breaking_news';
  const q = query(collection(db, path), where('isActive', '==', true), limit(30));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => mapDocToBreaking(d.id, d.data()));
      list.sort((a, b) => (a.priority || 99) - (b.priority || 99));
      onData(list);
    },
    (error) => {
      console.warn('[Firestore Live] breaking_news listener error:', error.message);
    }
  );
}

export function subscribeActiveAds(onData: (ads: AdvertisementCampaign[]) => void): Unsubscribe {
  const path = 'advertisements';
  const q = query(
    collection(db, path),
    where('status', '==', 'active'),
    where('approved', '==', true),
    limit(25)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => mapDocToAd(d.id, d.data()));
      onData(list);
    },
    (error) => {
      console.warn('[Firestore Live] advertisements listener error:', error.message);
    }
  );
}

export function subscribeVisibleCategories(onData: (cats: CategoryItem[]) => void): Unsubscribe {
  const path = 'categories';
  const q = query(collection(db, path), where('isVisible', '==', true), limit(40));
  return onSnapshot(
    q,
    (snap) => {
      const list: CategoryItem[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          nameHi: String(data.nameHi || ''),
          nameEn: String(data.nameEn || ''),
          slug: String(data.slug || d.id),
          order: Number(data.order || 0),
          isVisible: Boolean(data.isVisible),
        };
      });
      list.sort((a, b) => a.order - b.order);
      onData(list);
    },
    (error) => {
      console.warn('[Firestore Live] categories listener error:', error.message);
    }
  );
}

export function subscribeVideos(onData: (videos: VideoNewsItem[]) => void): Unsubscribe {
  const path = 'videos';
  const q = query(collection(db, path), where('views', '>=', 0), limit(30));
  return onSnapshot(
    q,
    (snap) => {
      const list: VideoNewsItem[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          title: String(data.title || ''),
          videoUrl: String(data.videoUrl || ''),
          thumbnailUrl: String(data.thumbnailUrl || ''),
          category: String(data.category || 'rajasthan'),
          duration: String(data.duration || '02:00'),
          views: Number(data.views || 0),
          publishedAt: timestampToIso(data.createdAt),
          source: (['youtube', 'instagram', 'direct'].includes(data.source) ? data.source : 'direct') as VideoNewsItem['source'],
        };
      });
      onData(list);
    },
    (error) => {
      console.warn('[Firestore Live] videos listener error:', error.message);
    }
  );
}

export function subscribeGalleries(onData: (galleries: PhotoGalleryAlbum[]) => void): Unsubscribe {
  const path = 'galleries';
  const q = query(collection(db, path), where('photoCount', '>=', 0), limit(20));
  return onSnapshot(
    q,
    (snap) => {
      const list: PhotoGalleryAlbum[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          title: String(data.title || ''),
          description: String(data.description || ''),
          coverImage: String(data.coverImage || ''),
          category: String(data.category || 'rajasthan'),
          photos: [],
          publishedAt: timestampToIso(data.createdAt),
        };
      });
      onData(list);
    },
    (error) => {
      console.warn('[Firestore Live] galleries listener error:', error.message);
    }
  );
}

// ==================== ONE-TIME BOUNDED READS ====================

export async function fetchPublishedArticlesFromFirestore(): Promise<Article[]> {
  try {
    const q = query(collection(db, 'articles'), where('status', '==', 'published'), limit(80));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapDocToArticle(d.id, d.data()));
  } catch (error) {
    console.warn('[Firestore] Public articles fetch notice:', error);
    return [];
  }
}

export async function fetchActiveBreakingFromFirestore(): Promise<BreakingNewsItem[]> {
  try {
    const q = query(collection(db, 'breaking_news'), where('isActive', '==', true), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapDocToBreaking(d.id, d.data()));
  } catch (error) {
    console.warn('[Firestore] Public breaking news fetch notice:', error);
    return [];
  }
}

export async function fetchActiveAdsFromFirestore(): Promise<AdvertisementCampaign[]> {
  try {
    const q = query(
      collection(db, 'advertisements'),
      where('status', '==', 'active'),
      where('approved', '==', true),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapDocToAd(d.id, d.data()));
  } catch (error) {
    console.warn('[Firestore] Public ads fetch notice:', error);
    return [];
  }
}

// ==================== ADMIN WRITES (VALIDATED & AUTHORIZED) ====================

export async function saveArticleToFirestore(article: Article, uid?: string, skipIfExists = false): Promise<'created' | 'updated' | 'skipped' | 'no_auth'> {
  const user = auth.currentUser;
  const authorId = toSafeDocId(uid || user?.uid || '', 'usr');
  if (!user || !user.emailVerified || !authorId) return 'no_auth';

  const docId = toSafeDocId(article.id, 'art');
  const path = `articles/${docId}`;
  const docRef = doc(db, 'articles', docId);
  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists() && skipIfExists) return 'skipped';

    const tags = (Array.isArray(article.tags) ? article.tags : [])
      .map((t) => clampStr(t, 64))
      .filter(Boolean)
      .slice(0, 20);
    const galleryImages = (Array.isArray(article.galleryImages) ? article.galleryImages : [])
      .map((u) => clampStr(u, 2048))
      .filter(Boolean)
      .slice(0, 10);

    const payload: Record<string, unknown> = {
      headline: clampStr(article.headline, 300, 'समाचार शीर्षक'),
      slug: clampStr(article.slug || docId, 200, docId),
      summary: clampStr(article.summary, 2000),
      content: clampStr(article.content, 50000),
      category: clampStr(article.category || 'rajasthan', 64, 'rajasthan'),
      mainImage: clampStr(article.mainImage, 2048),
      status: ['published', 'draft', 'scheduled'].includes(article.status) ? article.status : 'published',
      views: Math.max(0, Number(article.views || 0)),
      likesCount: Math.max(0, Number(article.likesCount || 0)),
      readingTimeMinutes: Math.min(180, Math.max(0, Number(article.readingTimeMinutes || 3))),
      isBreaking: Boolean(article.isBreaking),
      isHero: Boolean(article.isHero),
      isExclusive: Boolean(article.isExclusive),
      tags,
      galleryImages,
      updatedAt: serverTimestamp(),
    };

    if (article.district) payload.district = clampStr(article.district, 64);
    if (article.tehsil) payload.tehsil = clampStr(article.tehsil, 64);
    if (article.village) payload.village = clampStr(article.village, 64);
    if (article.imageCaption) payload.imageCaption = clampStr(article.imageCaption, 500);
    if (article.imageSource) payload.imageSource = clampStr(article.imageSource, 200);
    if (article.imageAlt) payload.imageAlt = clampStr(article.imageAlt, 300);
    if (article.videoUrl) payload.videoUrl = clampStr(article.videoUrl, 2048);
    if (article.sourceName) payload.sourceName = clampStr(article.sourceName, 200);
    if (article.sourceUrl) payload.sourceUrl = clampStr(article.sourceUrl, 2048);

    if (existingSnap.exists()) {
      await updateDoc(docRef, payload);
      return 'updated';
    } else {
      await setDoc(docRef, {
        ...payload,
        id: docId,
        authorId,
        publishedAt: serverTimestamp(),
        createdAt: serverTimestamp(),
      });
      return 'created';
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteArticleFromFirestore(id: string): Promise<boolean> {
  if (!auth.currentUser?.emailVerified) return false;
  const docId = toSafeDocId(id, 'art');
  const path = `articles/${docId}`;
  try {
    await deleteDoc(doc(db, 'articles', docId));
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveBreakingToFirestore(item: BreakingNewsItem, skipIfExists = false): Promise<'created' | 'updated' | 'skipped' | 'no_auth'> {
  const user = auth.currentUser;
  if (!user?.emailVerified) return 'no_auth';
  const docId = toSafeDocId(item.id, 'brk');
  const path = `breaking_news/${docId}`;
  const docRef = doc(db, 'breaking_news', docId);
  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists() && skipIfExists) return 'skipped';

    const payload: Record<string, unknown> = {
      text: clampStr(item.text, 500, 'ताज़ा समाचार'),
      isActive: Boolean(item.isActive),
      priority: Math.min(1000, Math.max(0, Number(item.priority || 1))),
      updatedAt: serverTimestamp(),
    };
    if (item.category) payload.category = clampStr(item.category, 64);
    if (item.linkArticleId) payload.linkArticleId = clampStr(item.linkArticleId, 128);
    if (item.linkUrl) payload.linkUrl = clampStr(item.linkUrl, 2048);

    if (existingSnap.exists()) {
      await updateDoc(docRef, payload);
      return 'updated';
    } else {
      await setDoc(docRef, {
        ...payload,
        id: docId,
        authorId: toSafeDocId(user.uid, 'usr'),
        createdAt: serverTimestamp(),
      });
      return 'created';
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteBreakingFromFirestore(id: string): Promise<boolean> {
  if (!auth.currentUser?.emailVerified) return false;
  const docId = toSafeDocId(id, 'brk');
  const path = `breaking_news/${docId}`;
  try {
    await deleteDoc(doc(db, 'breaking_news', docId));
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveAdToFirestore(ad: AdvertisementCampaign, skipIfExists = false): Promise<'created' | 'updated' | 'skipped' | 'no_auth'> {
  const user = auth.currentUser;
  if (!user?.emailVerified) return 'no_auth';
  const docId = toSafeDocId(ad.id, 'ad');
  const path = `advertisements/${docId}`;
  const docRef = doc(db, 'advertisements', docId);
  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists() && skipIfExists) return 'skipped';

    const payload: Record<string, unknown> = {
      campaignTitle: clampStr(ad.campaignTitle, 200, 'प्रायोजित विज्ञापन'),
      advertiserName: clampStr(ad.advertiserName, 200, 'प्रशासक'),
      placement: clampStr(ad.placement || 'homepage_top', 64, 'homepage_top'),
      imageUrl: clampStr(ad.imageUrl, 2048),
      targetUrl: clampStr(ad.targetUrl, 2048),
      desktopVisible: Boolean(ad.desktopVisible),
      mobileVisible: Boolean(ad.mobileVisible),
      impressions: Math.max(0, Number(ad.impressions || 0)),
      clicks: Math.max(0, Number(ad.clicks || 0)),
      status: ['active', 'paused', 'expired'].includes(ad.status) ? ad.status : 'active',
      startDate: clampStr(ad.startDate, 32),
      endDate: clampStr(ad.endDate, 32),
      pricingInr: Math.max(0, Number(ad.pricingInr || 0)),
      approved: Boolean(ad.approved),
      updatedAt: serverTimestamp(),
    };
    if (ad.logoUrl) payload.logoUrl = clampStr(ad.logoUrl, 2048);

    if (existingSnap.exists()) {
      await updateDoc(docRef, payload);
      return 'updated';
    } else {
      await setDoc(docRef, {
        ...payload,
        createdByAdmin: Boolean(ad.createdByAdmin),
        id: docId,
        authorId: toSafeDocId(user.uid, 'usr'),
        createdAt: serverTimestamp(),
      });
      return 'created';
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteAdFromFirestore(id: string): Promise<boolean> {
  if (!auth.currentUser?.emailVerified) return false;
  const docId = toSafeDocId(id, 'ad');
  const path = `advertisements/${docId}`;
  try {
    await deleteDoc(doc(db, 'advertisements', docId));
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveCategoryToFirestore(cat: CategoryItem, skipIfExists = false): Promise<'created' | 'updated' | 'skipped' | 'no_auth'> {
  const user = auth.currentUser;
  if (!user?.emailVerified) return 'no_auth';
  const docId = toSafeDocId(cat.id, 'cat').slice(0, 64);
  const path = `categories/${docId}`;
  const docRef = doc(db, 'categories', docId);
  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists() && skipIfExists) return 'skipped';

    const payload: Record<string, unknown> = {
      nameHi: clampStr(cat.nameHi, 100, cat.slug),
      nameEn: clampStr(cat.nameEn, 100, cat.slug),
      slug: clampStr(cat.slug, 64, docId),
      order: Math.min(1000, Math.max(0, Number(cat.order || 0))),
      isVisible: Boolean(cat.isVisible),
      updatedAt: serverTimestamp(),
    };
    if (existingSnap.exists()) {
      await updateDoc(docRef, payload);
      return 'updated';
    } else {
      await setDoc(docRef, {
        ...payload,
        id: docId,
        authorId: toSafeDocId(user.uid, 'usr'),
        createdAt: serverTimestamp(),
      });
      return 'created';
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCategoryFromFirestore(id: string): Promise<boolean> {
  if (!auth.currentUser?.emailVerified) return false;
  const docId = toSafeDocId(id, 'cat').slice(0, 64);
  const path = `categories/${docId}`;
  try {
    await deleteDoc(doc(db, 'categories', docId));
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveVideoToFirestore(video: VideoNewsItem, skipIfExists = false): Promise<'created' | 'updated' | 'skipped' | 'no_auth'> {
  const user = auth.currentUser;
  if (!user?.emailVerified) return 'no_auth';
  const docId = toSafeDocId(video.id, 'vid');
  const path = `videos/${docId}`;
  const docRef = doc(db, 'videos', docId);
  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists() && skipIfExists) return 'skipped';

    const payload: Record<string, unknown> = {
      title: clampStr(video.title, 300, 'वीडियो बुलेटिन'),
      videoUrl: clampStr(video.videoUrl, 2048),
      thumbnailUrl: clampStr(video.thumbnailUrl, 2048),
      category: clampStr(video.category || 'rajasthan', 64, 'rajasthan'),
      duration: clampStr(video.duration || '02:00', 20, '02:00'),
      views: Math.max(0, Number(video.views || 0)),
      source: ['youtube', 'instagram', 'direct'].includes(video.source) ? video.source : 'direct',
      updatedAt: serverTimestamp(),
    };
    if (existingSnap.exists()) {
      await updateDoc(docRef, payload);
      return 'updated';
    } else {
      await setDoc(docRef, {
        ...payload,
        id: docId,
        authorId: toSafeDocId(user.uid, 'usr'),
        createdAt: serverTimestamp(),
      });
      return 'created';
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteVideoFromFirestore(id: string): Promise<boolean> {
  if (!auth.currentUser?.emailVerified) return false;
  const docId = toSafeDocId(id, 'vid');
  const path = `videos/${docId}`;
  try {
    await deleteDoc(doc(db, 'videos', docId));
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveGalleryToFirestore(album: PhotoGalleryAlbum, skipIfExists = false): Promise<'created' | 'updated' | 'skipped' | 'no_auth'> {
  const user = auth.currentUser;
  if (!user?.emailVerified) return 'no_auth';
  const docId = toSafeDocId(album.id, 'gal');
  const path = `galleries/${docId}`;
  const docRef = doc(db, 'galleries', docId);
  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists() && skipIfExists) return 'skipped';

    const payload: Record<string, unknown> = {
      title: clampStr(album.title, 300, 'फोटो गैलरी'),
      description: clampStr(album.description, 2000),
      coverImage: clampStr(album.coverImage, 2048),
      category: clampStr(album.category || 'rajasthan', 64, 'rajasthan'),
      photoCount: Math.min(500, Math.max(0, Array.isArray(album.photos) ? album.photos.length : 0)),
      updatedAt: serverTimestamp(),
    };
    if (existingSnap.exists()) {
      await updateDoc(docRef, payload);
      return 'updated';
    } else {
      await setDoc(docRef, {
        ...payload,
        id: docId,
        authorId: toSafeDocId(user.uid, 'usr'),
        createdAt: serverTimestamp(),
      });
      return 'created';
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveSubmissionToFirestore(submission: PublicNewsSubmission): Promise<boolean> {
  const user = auth.currentUser;
  if (!user?.emailVerified) return false;
  const docId = toSafeDocId(submission.id, 'sub');
  const path = `submissions/${docId}`;
  try {
    const payload: Record<string, unknown> = {
      id: docId,
      ownerId: toSafeDocId(user.uid, 'usr'),
      headline: clampStr(submission.headline, 300),
      description: clampStr(submission.description, 10000),
      district: clampStr(submission.district, 64),
      tehsil: clampStr(submission.tehsil, 64),
      imageUrls: (Array.isArray(submission.imageUrls) ? submission.imageUrls : [])
        .map((u) => clampStr(u, 2048))
        .slice(0, 5),
      submitterName: clampStr(submission.submitterName, 120),
      mobile: clampStr(submission.mobile, 20),
      whatsapp: clampStr(submission.whatsapp, 20),
      consentGiven: true,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (submission.village) payload.village = clampStr(submission.village, 64);
    if (submission.videoUrl) payload.videoUrl = clampStr(submission.videoUrl, 2048);
    if (submission.email) payload.email = clampStr(submission.email, 254);

    await setDoc(doc(db, 'submissions', docId), payload);
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function savePromotionToFirestore(req: BusinessPromotionRequest): Promise<boolean> {
  const user = auth.currentUser;
  if (!user?.emailVerified) return false;
  const docId = toSafeDocId(req.id, 'promo');
  const path = `promotion_requests/${docId}`;
  try {
    const payload: Record<string, unknown> = {
      id: docId,
      ownerId: toSafeDocId(user.uid, 'usr'),
      businessName: clampStr(req.businessName, 200),
      contactPerson: clampStr(req.contactPerson, 120),
      mobile: clampStr(req.mobile, 20),
      whatsapp: clampStr(req.whatsapp, 20),
      category: clampStr(req.category, 64),
      title: clampStr(req.title, 200),
      description: clampStr(req.description, 5000),
      preferredPlacement: clampStr(req.preferredPlacement, 64),
      campaignDurationDays: Math.min(365, Math.max(1, Number(req.campaignDurationDays || 7))),
      budgetInr: Math.max(0, Number(req.budgetInr || 0)),
      status: 'pending',
      paymentStatus: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (req.email) payload.email = clampStr(req.email, 254);

    await setDoc(doc(db, 'promotion_requests', docId), payload);
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ==================== SAFE IDEMPOTENT FULL DATA TRANSFER (ADMIN ACTION ONLY) ====================

export interface MigrationSummary {
  success: boolean;
  requiresGoogleAuth?: boolean;
  created: {
    articles: number;
    breaking: number;
    categories: number;
    ads: number;
    videos: number;
    galleries: number;
  };
  skippedExisting: number;
  error?: string;
}

export async function migrateAllExistingDataToFirestore(data: {
  articles: Article[];
  breakingNews: BreakingNewsItem[];
  categories: CategoryItem[];
  advertisements: AdvertisementCampaign[];
  videos: VideoNewsItem[];
  galleries: PhotoGalleryAlbum[];
}): Promise<MigrationSummary> {
  const user = auth.currentUser;
  const created = { articles: 0, breaking: 0, categories: 0, ads: 0, videos: 0, galleries: 0 };
  if (!user || !user.emailVerified) {
    return {
      success: false,
      requiresGoogleAuth: true,
      created,
      skippedExisting: 0,
      error: 'कृपया पहले Google खाते से साइन इन करें ताकि सभी पुराना व नया डेटा सुरक्षित रूप से Firebase में ट्रांसफ़र हो सके।',
    };
  }

  let skippedExisting = 0;
  let skippedInvalid = 0;

  const tryTransfer = async (fn: () => Promise<'created' | 'updated' | 'skipped' | 'no_auth'>): Promise<boolean> => {
    try {
      const res = await fn();
      if (res === 'created') return true;
      if (res === 'skipped') skippedExisting++;
      return false;
    } catch {
      skippedInvalid++;
      return false;
    }
  };

  try {
    // 1. Transfer all articles (never overwrite existing!)
    for (const art of data.articles) {
      if (!art?.id || !art?.headline || art.headline.trim().length < 5) continue;
      if (await tryTransfer(() => saveArticleToFirestore(art, user.uid, true))) {
        created.articles++;
      }
    }

    // 2. Transfer breaking news
    for (const brk of data.breakingNews) {
      if (!brk?.id || !brk?.text || brk.text.trim().length < 3) continue;
      if (await tryTransfer(() => saveBreakingToFirestore(brk, true))) {
        created.breaking++;
      }
    }

    // 3. Transfer categories
    for (const cat of data.categories) {
      if (!cat?.id || !cat?.nameHi) continue;
      if (await tryTransfer(() => saveCategoryToFirestore(cat, true))) {
        created.categories++;
      }
    }

    // 4. Transfer active admin-approved ads
    for (const ad of data.advertisements) {
      if (!ad?.id || ad.isDemo || !ad.createdByAdmin) continue;
      if (await tryTransfer(() => saveAdToFirestore(ad, true))) {
        created.ads++;
      }
    }

    // 5. Transfer videos
    for (const vid of data.videos) {
      if (!vid?.id || !vid?.title) continue;
      if (await tryTransfer(() => saveVideoToFirestore(vid, true))) {
        created.videos++;
      }
    }

    // 6. Transfer galleries
    for (const gal of data.galleries) {
      if (!gal?.id || !gal?.title) continue;
      if (await tryTransfer(() => saveGalleryToFirestore(gal, true))) {
        created.galleries++;
      }
    }

    return {
      success: true,
      created,
      skippedExisting: skippedExisting + skippedInvalid,
    };
  } catch (err: any) {
    return {
      success: false,
      created,
      skippedExisting,
      error: err?.message || 'डेटा ट्रांसफ़र में त्रुटि आई',
    };
  }
}
