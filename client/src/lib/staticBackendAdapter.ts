import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { STATIC_DOCUMENTS, STATIC_GUIDES, findStaticDocument, findStaticGuide } from '../data/staticCatalog';

const DB_NAME = 'ekatra_static_portal_v1';
const DB_VERSION = 1;
const STORE_STATE = 'state';
const STORE_BLOBS = 'blobs';

interface StaticUserRecord {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  phone: string;
  age?: number;
  state: string;
  preferredLanguage: string;
  role: 'citizen';
  profile: {
    ageRange?: string;
    educationLevel?: string;
    employmentStatus?: string;
    lifeEvents?: string[];
  };
  privacyConsentAt: string;
  emailNotificationsEnabled: boolean;
  reminderDaysBeforeExpiry: number;
  avatarBlobId?: string;
  createdAt: string;
}

interface StaticState {
  currentUserId: string | null;
  users: StaticUserRecord[];
  folders: Array<{
    _id: string;
    userId: string;
    name: string;
    parentId?: string | null;
    category: string;
    createdAt: string;
    updatedAt: string;
  }>;
  vaultDocs: Array<Record<string, unknown> & { _id: string; userId: string; blobId: string }>;
  checklists: Array<Record<string, unknown> & { _id: string; userId: string }>;
  matches: Array<{ userId: string; slug: string; requirementKey: string; userDocumentId: string }>;
  notifications: Array<Record<string, unknown> & { _id: string; userId: string }>;
}

const DEFAULT_STATE: StaticState = {
  currentUserId: null,
  users: [],
  folders: [],
  vaultDocs: [],
  checklists: [],
  matches: [],
  notifications: [],
};

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_STATE)) db.createObjectStore(STORE_STATE);
      if (!db.objectStoreNames.contains(STORE_BLOBS)) db.createObjectStore(STORE_BLOBS);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function readState(): Promise<StaticState> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_STATE, 'readonly');
    const req = tx.objectStore(STORE_STATE).get('root');
    req.onsuccess = () => resolve((req.result as StaticState) || structuredClone(DEFAULT_STATE));
    req.onerror = () => reject(req.error);
  });
}

async function writeState(state: StaticState): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_STATE, 'readwrite');
    tx.objectStore(STORE_STATE).put(state, 'root');
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function putBlob(id: string, blob: Blob): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_BLOBS, 'readwrite');
    tx.objectStore(STORE_BLOBS).put(blob, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function getBlob(id: string): Promise<Blob | undefined> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_BLOBS, 'readonly');
    const req = tx.objectStore(STORE_BLOBS).get(id);
    req.onsuccess = () => resolve(req.result as Blob | undefined);
    req.onerror = () => reject(req.error);
  });
}

async function deleteBlob(id: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_BLOBS, 'readwrite');
    tx.objectStore(STORE_BLOBS).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function hashPassword(pw: string): Promise<string> {
  const data = new TextEncoder().encode(`ekatra:${pw}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function uid(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(12)))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function ageToRange(age?: number): string {
  if (!age) return '18_25';
  if (age < 18) return 'under_18';
  if (age <= 25) return '18_25';
  if (age <= 35) return '26_35';
  if (age <= 50) return '36_50';
  if (age <= 60) return '51_60';
  return 'above_60';
}

function serializeUser(u: StaticUserRecord) {
  return {
    id: u.id,
    fullName: u.fullName,
    email: u.email,
    phone: u.phone,
    age: u.age,
    state: u.state,
    preferredLanguage: u.preferredLanguage,
    role: u.role,
    profile: u.profile,
    privacyConsentAt: u.privacyConsentAt,
    emailNotificationsEnabled: u.emailNotificationsEnabled,
    reminderDaysBeforeExpiry: u.reminderDaysBeforeExpiry,
    avatarUrl: u.avatarBlobId?.startsWith('data:') ? u.avatarBlobId : '',
    createdAt: u.createdAt,
  };
}

function ok<T>(config: InternalAxiosRequestConfig, data: T, status = 200): AxiosResponse<T> {
  return { data, status, statusText: 'OK', headers: {}, config };
}

function errRes(config: InternalAxiosRequestConfig, status: number, code: string, message: string) {
  return Promise.reject({
    isAxiosError: true,
    message,
    config,
    response: { status, data: { success: false, error: { code, message } } },
  });
}

function parseBody(data: unknown): Record<string, unknown> {
  if (!data) return {};
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  }
  if (typeof data === 'object' && !(data instanceof FormData)) {
    return data as Record<string, unknown>;
  }
  return {};
}

export const staticBackendAdapter: AxiosAdapter = async (config) => {
  const method = (config.method || 'get').toUpperCase();
  const rawUrl = config.url || '/';
  const cleanPath = rawUrl.replace(/^https?:\/\/[^/]+/, '').replace(/^\/api/, '').split('?')[0] || '/';
  const state = await readState();
  const user = state.users.find((u) => u.id === state.currentUserId) || null;

  // --- AUTH ---
  if (cleanPath === '/auth/refresh' && method === 'POST') {
    if (!user) return ok(config, { success: true, data: { authenticated: false, accessToken: null, user: null } });
    return ok(config, { success: true, data: { accessToken: `static-jwt-${user.id}`, user: serializeUser(user) } });
  }

  if (cleanPath === '/auth/register' && method === 'POST') {
    const body = parseBody(config.data);
    const email = String(body.email || '').trim().toLowerCase();
    if (!email.endsWith('@ekatra.com')) {
      return errRes(config, 400, 'INVALID_EMAIL', 'Please use your dedicated @ekatra.com email ID.');
    }
    if (!body.phone || String(body.phone).trim().length < 8) {
      return errRes(config, 400, 'VALIDATION_ERROR', 'Phone number is required.');
    }
    if (state.users.some((u) => u.email === email)) {
      return errRes(config, 409, 'EMAIL_EXISTS', 'An account with this email already exists.');
    }
    const newUser: StaticUserRecord = {
      id: uid(),
      fullName: String(body.fullName || 'Citizen'),
      email,
      passwordHash: await hashPassword(String(body.password || '')),
      phone: String(body.phone || ''),
      age: body.age ? Number(body.age) : undefined,
      state: String(body.state || 'Maharashtra'),
      preferredLanguage: String(body.preferredLanguage || 'English'),
      role: 'citizen',
      profile: { ageRange: ageToRange(body.age ? Number(body.age) : undefined) },
      privacyConsentAt: new Date().toISOString(),
      emailNotificationsEnabled: true,
      reminderDaysBeforeExpiry: 60,
      createdAt: new Date().toISOString(),
    };
    state.users.push(newUser);
    state.currentUserId = newUser.id;
    await writeState(state);
    return ok(config, { success: true, data: { accessToken: `static-jwt-${newUser.id}`, user: serializeUser(newUser) } }, 201);
  }

  if (cleanPath === '/auth/login' && method === 'POST') {
    const body = parseBody(config.data);
    const email = String(body.email || '').trim().toLowerCase();
    const pwHash = await hashPassword(String(body.password || ''));
    const found = state.users.find((u) => u.email === email && u.passwordHash === pwHash);
    if (!found) {
      return errRes(config, 401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
    }
    state.currentUserId = found.id;
    await writeState(state);
    return ok(config, { success: true, data: { accessToken: `static-jwt-${found.id}`, user: serializeUser(found) } });
  }

  if (cleanPath === '/auth/logout' && method === 'POST') {
    state.currentUserId = null;
    await writeState(state);
    return ok(config, { success: true, message: 'Signed out.' });
  }

  // --- PUBLIC DOCUMENTS & GUIDES ---
  if (cleanPath === '/documents' && method === 'GET') {
    return ok(config, { success: true, data: STATIC_DOCUMENTS });
  }
  if (cleanPath.startsWith('/documents/') && !cleanPath.includes('requirements') && method === 'GET') {
    const slug = cleanPath.replace('/documents/', '');
    const doc = findStaticDocument(slug);
    if (!doc) return errRes(config, 404, 'NOT_FOUND', 'Document not found');
    return ok(config, { success: true, data: doc });
  }
  if (cleanPath === '/guides' && method === 'GET') {
    return ok(config, { success: true, data: STATIC_GUIDES });
  }
  if (cleanPath.startsWith('/guides/') && method === 'GET') {
    const slug = cleanPath.replace('/guides/', '');
    const guide = findStaticGuide(slug);
    if (!guide) return errRes(config, 404, 'NOT_FOUND', 'Guide not found');
    return ok(config, { success: true, data: guide });
  }

  // Require authenticated user for private endpoints
  if (!user) {
    return errRes(config, 401, 'UNAUTHORIZED', 'Please sign in to continue.');
  }

  // --- USERS & SESSIONS ---
  if (cleanPath === '/users/me' && method === 'GET') {
    return ok(config, { success: true, data: serializeUser(user) });
  }
  if (cleanPath === '/users/me' && method === 'PUT') {
    const body = parseBody(config.data);
    if (body.fullName !== undefined) user.fullName = String(body.fullName);
    if (body.phone !== undefined) user.phone = String(body.phone);
    if (body.age !== undefined) {
      user.age = Number(body.age);
      user.profile.ageRange = ageToRange(user.age);
    }
    if (body.state !== undefined) user.state = String(body.state);
    if (body.preferredLanguage !== undefined) user.preferredLanguage = String(body.preferredLanguage);
    if (body.emailNotificationsEnabled !== undefined) user.emailNotificationsEnabled = Boolean(body.emailNotificationsEnabled);
    if (body.reminderDaysBeforeExpiry !== undefined) user.reminderDaysBeforeExpiry = Number(body.reminderDaysBeforeExpiry);
    if (body.profile && typeof body.profile === 'object') user.profile = { ...user.profile, ...(body.profile as Record<string, unknown>) };
    await writeState(state);
    return ok(config, { success: true, data: serializeUser(user) });
  }
  if (cleanPath === '/users/me' && method === 'DELETE') {
    state.users = state.users.filter((u) => u.id !== user.id);
    state.currentUserId = null;
    await writeState(state);
    return ok(config, { success: true });
  }
  if (cleanPath === '/users/me/avatar' && method === 'POST' && config.data instanceof FormData) {
    const file = config.data.get('avatar') as File | null;
    if (file) {
      const dataUrl = await new Promise<string>((resolve) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result || ''));
        r.readAsDataURL(file);
      });
      user.avatarBlobId = dataUrl;
      await writeState(state);
    }
    const serialized = serializeUser(user);
    serialized.avatarUrl = user.avatarBlobId || '';
    return ok(config, { success: true, data: serialized });
  }
  if (cleanPath === '/users/me/avatar' && method === 'DELETE') {
    if (user.avatarBlobId) await deleteBlob(user.avatarBlobId);
    user.avatarBlobId = undefined;
    await writeState(state);
    return ok(config, { success: true, data: serializeUser(user) });
  }
  if (cleanPath === '/users/sessions') {
    return ok(config, {
      success: true,
      data: [{ sessionId: 'current', deviceInformation: 'This Browser', ipAddress: 'Local', lastActiveAt: new Date().toISOString(), createdAt: user.createdAt, isCurrent: true }],
    });
  }
  if (cleanPath === '/users/me/export') {
    const blob = new Blob([JSON.stringify({ account: serializeUser(user), checklistCount: state.checklists.length, filesCount: state.vaultDocs.length }, null, 2)], { type: 'application/json' });
    return ok(config, blob);
  }

  // --- DASHBOARD ---
  if (cleanPath === '/users/dashboard' && method === 'GET') {
    const myChecklist = state.checklists.filter((c) => c.userId === user.id);
    const myDocs = state.vaultDocs.filter((d) => d.userId === user.id);
    const myNotifs = state.notifications.filter((n) => n.userId === user.id && !n.readAt);
    const completed = myChecklist.filter((c) => c.status === 'completed').length;
    const totalRequired = STATIC_DOCUMENTS.length;
    const pending = Math.max(0, totalRequired - completed);
    return ok(config, {
      success: true,
      data: {
        stats: {
          totalRequired,
          completed,
          pending,
          expiringSoon: 0,
          expired: 0,
          vaultCount: myDocs.length,
          completionPercentage: Math.round((completed / totalRequired) * 100),
          unreadNotificationsCount: myNotifs.length,
        },
        recentDocuments: myDocs.slice(0, 5),
        expiringDocuments: [],
        recommendations: [],
        upcomingReminders: myNotifs.slice(0, 5),
      },
    });
  }

  // --- CHECKLIST ---
  if (cleanPath === '/checklist' && method === 'GET') {
    const items = state.checklists.filter((c) => c.userId === user.id);
    return ok(config, { success: true, data: items, summary: { total: STATIC_DOCUMENTS.length, applicable: STATIC_DOCUMENTS.length, completed: items.filter((i) => i.status === 'completed').length, pending: STATIC_DOCUMENTS.length, notApplicable: 0, completionPercentage: 0 } });
  }
  if (cleanPath === '/checklist' && method === 'POST') {
    const body = parseBody(config.data);
    const doc = body.documentId ? findStaticDocument(String(body.documentId)) : undefined;
    const entry = { _id: uid(), userId: user.id, ...body, documentId: doc, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    state.checklists.push(entry);
    await writeState(state);
    return ok(config, { success: true, data: entry }, 201);
  }
  if (cleanPath.startsWith('/checklist/') && method === 'PATCH') {
    const id = cleanPath.replace('/checklist/', '');
    const body = parseBody(config.data);
    const item = state.checklists.find((c) => c._id === id && c.userId === user.id);
    if (item) {
      Object.assign(item, body, { updatedAt: new Date().toISOString() });
      await writeState(state);
    }
    return ok(config, { success: true, data: item });
  }
  if (cleanPath.startsWith('/checklist/') && method === 'DELETE') {
    const id = cleanPath.replace('/checklist/', '');
    state.checklists = state.checklists.filter((c) => !(c._id === id && c.userId === user.id));
    await writeState(state);
    return ok(config, { success: true });
  }

  // --- MY DRIVE ---
  if (cleanPath === '/drive/folders' && method === 'GET') {
    return ok(config, { success: true, data: state.folders.filter((f) => f.userId === user.id) });
  }
  if (cleanPath === '/drive/folders' && method === 'POST') {
    const body = parseBody(config.data);
    const folder = { _id: uid(), userId: user.id, name: String(body.name || 'Folder'), parentId: (body.parentId as string) || null, category: String(body.category || 'Personal Records'), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    state.folders.push(folder);
    await writeState(state);
    return ok(config, { success: true, data: folder }, 201);
  }
  if (cleanPath.startsWith('/drive/folders/') && method === 'DELETE') {
    const id = cleanPath.replace('/drive/folders/', '');
    state.folders = state.folders.filter((f) => !(f._id === id && f.userId === user.id));
    await writeState(state);
    return ok(config, { success: true });
  }
  if (cleanPath === '/vault' && method === 'GET') {
    const files = state.vaultDocs.filter((d) => d.userId === user.id);
    const usedBytes = files.reduce((s, f) => s + Number(f.fileSize || 0), 0);
    return ok(config, {
      success: true,
      data: files,
      storage: { usedBytes, quotaBytes: 100 * 1024 * 1024, fileCount: files.length, folderCount: state.folders.filter((f) => f.userId === user.id).length, usedPercentage: Math.min(100, Math.round((usedBytes / (100 * 1024 * 1024)) * 100)) },
    });
  }
  if ((cleanPath === '/vault/upload' || cleanPath === '/vault/upload-multiple') && method === 'POST' && config.data instanceof FormData) {
    const files: File[] = [];
    const single = config.data.get('file');
    if (single instanceof File) files.push(single);
    for (const f of config.data.getAll('files')) if (f instanceof File) files.push(f);
    const expiryDate = String(config.data.get('expiryDate') || '');
    const category = String(config.data.get('category') || 'Identity Documents');
    const folderId = config.data.get('folderId') ? String(config.data.get('folderId')) : null;
    const created: Array<Record<string, unknown>> = [];
    for (const file of files) {
      const id = uid();
      const blobId = uid();
      await putBlob(blobId, file);
      const ext = file.name.split('.').pop()?.toUpperCase() || 'FILE';
      const rec = {
        _id: id,
        userId: user.id,
        blobId,
        folderId,
        title: String(config.data.get('title') || file.name.replace(/\.[^.]+$/, '')),
        description: String(config.data.get('description') || ''),
        category,
        issuingAuthority: String(config.data.get('issuingAuthority') || ''),
        originalFilename: file.name,
        mimeType: file.type || 'application/octet-stream',
        fileExtension: ext,
        fileSize: file.size,
        expiryDate: expiryDate || undefined,
        verificationStatus: 'uploaded',
        versionNumber: 1,
        previousVersions: [],
        uploadedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      };
      state.vaultDocs.unshift(rec);
      created.push(rec);
    }
    await writeState(state);
    return ok(config, { success: true, data: cleanPath === '/vault/upload' ? created[0] : created }, 201);
  }
  if (cleanPath.endsWith('/download') && method === 'GET') {
    const id = cleanPath.replace('/vault/', '').replace('/download', '');
    const doc = state.vaultDocs.find((d) => d._id === id && d.userId === user.id);
    if (!doc) return errRes(config, 404, 'NOT_FOUND', 'File not found');
    const blob = await getBlob(doc.blobId);
    if (!blob) return errRes(config, 404, 'NOT_FOUND', 'File content not found');
    return ok(config, { success: true, data: { url: URL.createObjectURL(blob), expiresInSeconds: 180 } });
  }
  if (cleanPath.startsWith('/vault/') && method === 'GET') {
    const id = cleanPath.replace('/vault/', '');
    const doc = state.vaultDocs.find((d) => d._id === id && d.userId === user.id);
    if (!doc) return errRes(config, 404, 'NOT_FOUND', 'File not found');
    return ok(config, { success: true, data: doc });
  }
  if (cleanPath.startsWith('/vault/') && method === 'PATCH') {
    const id = cleanPath.replace('/vault/', '');
    const body = parseBody(config.data);
    const doc = state.vaultDocs.find((d) => d._id === id && d.userId === user.id);
    if (doc) {
      Object.assign(doc, body);
      await writeState(state);
    }
    return ok(config, { success: true, data: doc });
  }
  if (cleanPath.startsWith('/vault/') && method === 'DELETE') {
    const id = cleanPath.replace('/vault/', '');
    const doc = state.vaultDocs.find((d) => d._id === id && d.userId === user.id);
    if (doc) await deleteBlob(doc.blobId);
    state.vaultDocs = state.vaultDocs.filter((d) => !(d._id === id && d.userId === user.id));
    await writeState(state);
    return ok(config, { success: true });
  }

  // --- WHAT'S NEEDED & NOTIFICATIONS ---
  if (cleanPath.includes('/requirements-check') && method === 'GET') {
    const slug = cleanPath.split('/')[2];
    const doc = findStaticDocument(slug) || STATIC_DOCUMENTS[0];
    const myFiles = state.vaultDocs.filter((d) => d.userId === user.id);
    const reqs = doc.requiredDocuments.map((label, idx) => {
      const key = `req_${idx}`;
      const match = state.matches.find((m) => m.userId === user.id && m.slug === doc.slug && m.requirementKey === key);
      const file = match ? myFiles.find((f) => f._id === match.userDocumentId) : null;
      return { key, label, mandatory: true, acceptedFormats: ['PDF', 'JPG', 'PNG'], categoryHint: 'Identity Documents', status: file ? 'available' : 'missing', matchSource: file ? 'selected' : 'none', matchedFile: file || null };
    });
    const avail = reqs.filter((r) => r.status === 'available').length;
    return ok(config, { success: true, data: { document: doc, summary: { mandatoryTotal: reqs.length, mandatoryAvailable: avail, needsUpdatingCount: 0, missingCount: reqs.length - avail, readinessPercentage: reqs.length ? Math.round((avail / reqs.length) * 100) : 0 }, requirements: reqs, driveFiles: myFiles } });
  }
  if (cleanPath.includes('/requirements-match') && method === 'PUT') {
    const slug = cleanPath.split('/')[2];
    const body = parseBody(config.data);
    state.matches = state.matches.filter((m) => !(m.userId === user.id && m.slug === slug && m.requirementKey === body.requirementKey));
    if (body.userDocumentId) {
      state.matches.push({ userId: user.id, slug, requirementKey: String(body.requirementKey), userDocumentId: String(body.userDocumentId) });
    }
    await writeState(state);
    return ok(config, { success: true });
  }
  if (cleanPath === '/notifications' && method === 'GET') {
    return ok(config, { success: true, data: state.notifications.filter((n) => n.userId === user.id) });
  }
  if (cleanPath === '/recommendations' && method === 'GET') {
    return ok(config, { success: true, data: [] });
  }

  return ok(config, { success: true, data: [] });
};
