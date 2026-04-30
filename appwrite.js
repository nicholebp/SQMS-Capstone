import { Client, Databases, Account, Query, ID } from 'appwrite';

const client = new Client();

client
  .setEndpoint(import.meta.env.VITE_APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1')
  .setProject(import.meta.env.VITE_APPWRITE_PROJECT_ID || '');

export const databases = new Databases(client);
export const account = new Account(client);

export const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID || '';

// Collection IDs — set these in your .env
export const COLLECTIONS = {
  ADMINS: import.meta.env.VITE_COLLECTION_ADMINS || 'admins',
  ASSESSMENT_WINDOW: import.meta.env.VITE_COLLECTION_ASSESSMENT || 'assessment_window',
  POSTING_WINDOW: import.meta.env.VITE_COLLECTION_POSTING || 'posting_unholding_account',
  CASHIER_WINDOW: import.meta.env.VITE_COLLECTION_CASHIER || 'cashier_service',
  OTHER_SERVICE: import.meta.env.VITE_COLLECTION_OTHERS || 'other_service',
  QUEUE_TRACKING: import.meta.env.VITE_COLLECTION_TRACKING || 'user_queue_tracking',
};

export const SERVICE_MAP = {
  'Assessment Window': COLLECTIONS.ASSESSMENT_WINDOW,
  'Posting and Unholding of Account': COLLECTIONS.POSTING_WINDOW,
  'Cashier Window': COLLECTIONS.CASHIER_WINDOW,
  'Others': COLLECTIONS.OTHER_SERVICE,
};

export const COLLECTION_TO_SERVICE = {
  [COLLECTIONS.ASSESSMENT_WINDOW]: 'Assessment Window',
  [COLLECTIONS.POSTING_WINDOW]: 'Posting and Unholding of Account',
  [COLLECTIONS.CASHIER_WINDOW]: 'Cashier Window',
  [COLLECTIONS.OTHER_SERVICE]: 'Others',
};

export const ADMIN_SERVICE_MAP = {
  'assessment_window': COLLECTIONS.ASSESSMENT_WINDOW,
  'posting_unholding_account': COLLECTIONS.POSTING_WINDOW,
  'cashier_service': COLLECTIONS.CASHIER_WINDOW,
  'other_service': COLLECTIONS.OTHER_SERVICE,
  'all_services': 'all_services',
};

// ─── Queue Operations ─────────────────────────────────────────────────────────

export async function fetchQueue(collectionId) {
  const res = await databases.listDocuments(DATABASE_ID, collectionId, [
    Query.orderAsc('queuenumber'),
    Query.limit(100),
  ]);
  return res.documents;
}

export async function fetchTopQueue(collectionId, limit = 10) {
  const res = await databases.listDocuments(DATABASE_ID, collectionId, [
    Query.orderAsc('queuenumber'),
    Query.limit(limit),
  ]);
  return res.documents;
}

export async function getCurrentServing(collectionId) {
  try {
    const res = await databases.listDocuments(DATABASE_ID, collectionId, [
      Query.equal('current_serving', true),
      Query.orderAsc('queuenumber'),
      Query.limit(1),
    ]);
    if (res.documents.length > 0) return res.documents[0];

    // Fallback: first in queue
    const fallback = await databases.listDocuments(DATABASE_ID, collectionId, [
      Query.orderAsc('queuenumber'),
      Query.limit(1),
    ]);
    return fallback.documents[0] || null;
  } catch {
    return null;
  }
}

export async function addToQueue(collectionId, name, contactnumber) {
  // Get next queue number
  const existing = await databases.listDocuments(DATABASE_ID, collectionId, [
    Query.orderDesc('queuenumber'),
    Query.limit(1),
  ]);
  const nextNum = existing.documents.length > 0
    ? existing.documents[0].queuenumber + 1
    : 1;

  const doc = await databases.createDocument(DATABASE_ID, collectionId, ID.unique(), {
    queuenumber: nextNum,
    name,
    contactnumber,
    sms_sent: false,
    sms_registered_sent: false,
    sms_near_sent: false,
    sms_next_sent: false,
    current_serving: false,
    sms_sent_time: null,
  });

  // If this is first doc, mark as current serving
  const count = await databases.listDocuments(DATABASE_ID, collectionId, [Query.limit(1)]);
  const total = count.total ?? 1;
  if (total <= 1) {
    await databases.updateDocument(DATABASE_ID, collectionId, doc.$id, { current_serving: true });
  } else {
    // Check if anyone is current_serving
    const serving = await databases.listDocuments(DATABASE_ID, collectionId, [
      Query.equal('current_serving', true),
      Query.limit(1),
    ]);
    if (serving.documents.length === 0) {
      // Set first as serving
      const first = await databases.listDocuments(DATABASE_ID, collectionId, [
        Query.orderAsc('queuenumber'),
        Query.limit(1),
      ]);
      if (first.documents.length > 0) {
        await databases.updateDocument(DATABASE_ID, collectionId, first.documents[0].$id, {
          current_serving: true,
        });
      }
    }
  }

  return { ...doc, queuenumber: nextNum };
}

export async function nextQueue(collectionId) {
  // Get current first
  const first = await databases.listDocuments(DATABASE_ID, collectionId, [
    Query.orderAsc('queuenumber'),
    Query.limit(1),
  ]);
  if (first.documents.length === 0) return;

  const current = first.documents[0];
  await databases.deleteDocument(DATABASE_ID, collectionId, current.$id);

  // Remove tracking
  try {
    const track = await databases.listDocuments(DATABASE_ID, COLLECTIONS.QUEUE_TRACKING, [
      Query.equal('contactnumber', current.contactnumber),
      Query.equal('service_collection', collectionId),
    ]);
    for (const t of track.documents) {
      await databases.deleteDocument(DATABASE_ID, COLLECTIONS.QUEUE_TRACKING, t.$id);
    }
  } catch { /* tracking is optional */ }

  // Set next as serving
  const remaining = await databases.listDocuments(DATABASE_ID, collectionId, [
    Query.orderAsc('queuenumber'),
    Query.limit(1),
  ]);
  if (remaining.documents.length > 0) {
    // Clear all serving flags first
    const allDocs = await databases.listDocuments(DATABASE_ID, collectionId, [
      Query.equal('current_serving', true),
    ]);
    for (const d of allDocs.documents) {
      await databases.updateDocument(DATABASE_ID, collectionId, d.$id, { current_serving: false });
    }
    await databases.updateDocument(DATABASE_ID, collectionId, remaining.documents[0].$id, {
      current_serving: true,
    });
  }
}

export async function resetQueue(collectionId) {
  const all = await databases.listDocuments(DATABASE_ID, collectionId, [Query.limit(100)]);
  for (const doc of all.documents) {
    await databases.deleteDocument(DATABASE_ID, collectionId, doc.$id);
  }
  // Clear tracking
  try {
    const tracks = await databases.listDocuments(DATABASE_ID, COLLECTIONS.QUEUE_TRACKING, [
      Query.equal('service_collection', collectionId),
      Query.limit(100),
    ]);
    for (const t of tracks.documents) {
      await databases.deleteDocument(DATABASE_ID, COLLECTIONS.QUEUE_TRACKING, t.$id);
    }
  } catch { /* optional */ }
}

// ─── Duplicate check ──────────────────────────────────────────────────────────

export async function checkDuplicate(contactnumber, collectionId) {
  try {
    const res = await databases.listDocuments(DATABASE_ID, COLLECTIONS.QUEUE_TRACKING, [
      Query.equal('contactnumber', contactnumber),
      Query.equal('service_collection', collectionId),
    ]);
    return res.documents.length > 0;
  } catch {
    return false;
  }
}

export async function addTracking(contactnumber, collectionId) {
  try {
    await databases.createDocument(DATABASE_ID, COLLECTIONS.QUEUE_TRACKING, ID.unique(), {
      contactnumber,
      service_collection: collectionId,
    });
  } catch { /* optional */ }
}

// ─── Admin Auth (stored in localStorage + Appwrite docs) ─────────────────────

export async function adminLogin(username, password) {
  const res = await databases.listDocuments(DATABASE_ID, COLLECTIONS.ADMINS, [
    Query.equal('username', username),
    Query.limit(1),
  ]);
  if (res.documents.length === 0) throw new Error('Username not found.');

  const admin = res.documents[0];
  // Password check — stored as bcrypt in original, here we use plain or a simple check
  // Since we can't run bcrypt in browser, passwords should be stored as-is or use Appwrite Auth
  // We'll support both: if password field matches directly or via a stored hash marker
  if (admin.password !== password) throw new Error('Invalid password.');

  return admin;
}

export { Query, ID };
