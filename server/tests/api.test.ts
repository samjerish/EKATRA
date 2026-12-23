import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import fs from 'fs/promises';
import path from 'path';
import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { seedDatabase } from '../src/seed/seed.js';
import { env } from '../src/config/env.js';

const app = createApp();

// Minimal valid 1x1 PNG buffer
const VALID_PNG = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
  'hex',
);

describe('EKATRA API & Security Workflows', () => {
  let citizenToken = '';
  let secondUserToken = '';
  let adminToken = '';
  let passportDocId = '';
  let uploadedVaultId = '';
  let checklistItemId = '';

  beforeAll(async () => {
    process.env.MONGODB_URI = '';
    process.env.USE_MEMORY_DB_FALLBACK = 'true';
    await connectDatabase();
    await seedDatabase({ quiet: true });
  }, 60_000);

  afterAll(async () => {
    await disconnectDatabase();
    await fs.rm(path.resolve(env.privateStorageDir), { recursive: true, force: true }).catch(() => { });
  });

  it('responds healthy on GET /api/health', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.service).toBe('ekatra-api');
  });

  it('lists all 9 categories and 18 seeded documents with guides', async () => {
    const cats = await request(app).get('/api/documents/categories');
    expect(cats.status).toBe(200);
    expect(cats.body.data.length).toBe(9);

    const docs = await request(app).get('/api/documents');
    expect(docs.status).toBe(200);
    expect(docs.body.data.length).toBeGreaterThanOrEqual(16);

    const passport = docs.body.data.find((d: { slug: string }) => d.slug === 'passport');
    expect(passport).toBeDefined();
    passportDocId = passport._id;

    const guide = await request(app).get('/api/guides/passport');
    expect(guide.status).toBe(200);
    expect(guide.body.data.steps.length).toBeGreaterThanOrEqual(4);
    expect(guide.body.data.officialLinks[0].url).toContain('passportindia.gov.in');
  });

  it('registers a citizen with dedicated @ekatra.com email ID without Aadhaar/PAN and sets HTTP-only refresh cookie', async () => {
    const res = await request(app).post('/api/auth/register').send({
      fullName: 'Priya Nair',
      email: 'priya@ekatra.com',
      password: 'Password123',
      age: 17,
      phone: '+91 9800000001',
      state: 'Kerala',
      preferredLanguage: 'English',
      privacyConsent: true,
    });

    expect(res.status).toBe(201);
    expect(res.body.data.accessToken).toBeTruthy();
    expect(res.body.data.user.email).toBe('priya@ekatra.com');
    expect(res.body.data.user.age).toBe(17);
    expect(res.body.data.user.profile.ageRange).toBe('under_18');
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(res.headers['set-cookie']?.join(';')).toContain('HttpOnly');
    expect(res.headers['set-cookie']?.join(';')).toMatch(/Max-Age=3153599\d|Max-Age=31536000/);
    citizenToken = res.body.data.accessToken;

    const user2 = await request(app).post('/api/auth/register').send({
      fullName: 'Rohan Kulkarni',
      email: 'rohan@ekatra.com',
      password: 'Password123',
      age: 29,
      phone: '+91 9800000002',
      state: 'Maharashtra',
      preferredLanguage: 'English',
      privacyConsent: true,
    });
    expect(user2.status).toBe(201);
    expect(user2.body.data.user.age).toBe(29);
    expect(user2.body.data.user.profile.ageRange).toBe('26_35');
    secondUserToken = user2.body.data.accessToken;

    // Missing or invalid age is rejected cleanly
    const badAge = await request(app).post('/api/auth/register').send({
      fullName: 'Bad Age User',
      email: 'badage@ekatra.com',
      password: 'Password123',
      age: 0,
      state: 'Maharashtra',
      preferredLanguage: 'English',
      privacyConsent: true,
    });
    expect(badAge.status).toBe(400);

    // Non-@ekatra.com email is rejected cleanly
    const externalEmail = await request(app).post('/api/auth/register').send({
      fullName: 'External User',
      email: 'someone@gmail.com',
      password: 'Password123',
      age: 24,
      state: 'Maharashtra',
      preferredLanguage: 'English',
      privacyConsent: true,
    });
    expect(externalEmail.status).toBe(400);
  });

  it('blocks unauthenticated access to private routes and enforces RBAC on admin routes', async () => {
    const unauth = await request(app).get('/api/vault');
    expect(unauth.status).toBe(401);

    const citizenAdmin = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${citizenToken}`);
    expect(citizenAdmin.status).toBe(403);

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: env.seedAdminEmail,
      password: env.seedAdminPassword,
    });
    expect(adminLogin.status).toBe(200);
    adminToken = adminLogin.body.data.accessToken;

    const okAdmin = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(okAdmin.status).toBe(200);
    expect(okAdmin.body.data.stats.totalDocuments).toBeGreaterThanOrEqual(16);
  });

  it('supports checklist CRUD and updates dashboard completion metrics', async () => {
    const createRes = await request(app)
      .post('/api/checklist')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({
        documentId: passportDocId,
        lifeStage: 'employment',
        status: 'pending',
        notes: 'Apply before next quarter',
      });
    expect(createRes.status).toBe(201);
    checklistItemId = createRes.body.data._id;

    const patchRes = await request(app)
      .patch(`/api/checklist/${checklistItemId}`)
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({ status: 'completed' });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.status).toBe('completed');

    const summary = await request(app)
      .get('/api/users/dashboard')
      .set('Authorization', `Bearer ${citizenToken}`);
    expect(summary.status).toBe(200);
    expect(summary.body.data.stats.totalRequired).toBe(18);
    expect(summary.body.data.stats.completed).toBe(1);
    expect(summary.body.data.stats.pending).toBe(17);
    expect(summary.body.data.stats.completionPercentage).toBe(Math.round((1 / 18) * 100));
  });

  it('rejects spoofed file magic bytes on vault upload', async () => {
    const res = await request(app)
      .post('/api/vault/upload')
      .set('Authorization', `Bearer ${citizenToken}`)
      .field('title', 'Spoofed File')
      .field('category', 'Identity and Citizenship')
      .attach('file', Buffer.from('not-actually-a-pdf-content'), {
        filename: 'fake.pdf',
        contentType: 'application/pdf',
      });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('FILE_SIGNATURE_MISMATCH');
    expect(res.body.error.details.approved).toBe(false);
    expect(res.body.error.details.checks.length).toBe(5);
  });

  it('uploads a valid PNG privately, serves via signed URL, and blocks IDOR access by another user', async () => {
    const uploadRes = await request(app)
      .post('/api/vault/upload')
      .set('Authorization', `Bearer ${citizenToken}`)
      .field('title', 'Test Receipt Scan')
      .field('category', 'Identity and Citizenship')
      .field('expiryDate', new Date(Date.now() + 30 * 86400000).toISOString())
      .attach('file', VALID_PNG, {
        filename: 'receipt.png',
        contentType: 'image/png',
      });
    expect(uploadRes.status).toBe(201);
    expect(uploadRes.body.data.verificationStatus).toBe('uploaded'); // never claims government-verified
    expect(uploadRes.body.data.verificationReport.status).toBe('passed_integrity_check');
    expect(uploadRes.body.data.verificationReport.score).toBe(100);
    expect(uploadRes.body.expiryAlert.withinTwoMonths).toBe(true);
    uploadedVaultId = uploadRes.body.data._id;

    // Owner gets short-lived signed download URL
    const dlRes = await request(app)
      .get(`/api/vault/${uploadedVaultId}/download`)
      .set('Authorization', `Bearer ${citizenToken}`);
    expect(dlRes.status).toBe(200);
    const signedUrl: string = dlRes.body.data.url;
    expect(signedUrl).toContain('sig=');

    // Signed URL streams bytes successfully
    const streamRes = await request(app).get(signedUrl);
    expect(streamRes.status).toBe(200);
    expect(streamRes.headers['content-type']).toBe('image/png');

    // Tampered signature is rejected
    const tamperedUrl = signedUrl.replace(/sig=([^&]+)/, 'sig=$1bad');
    const tamperedRes = await request(app).get(tamperedUrl);
    expect(tamperedRes.status).toBe(403);

    // Tampered disposition is rejected
    const badDispRes = await request(app).get(`${signedUrl}tampered`);
    expect(badDispRes.status).toBe(400);

    // IDOR: Second user CANNOT view, download, or delete first user's file
    const idorRead = await request(app)
      .get(`/api/vault/${uploadedVaultId}`)
      .set('Authorization', `Bearer ${secondUserToken}`);
    expect(idorRead.status).toBe(404);

    const idorDownload = await request(app)
      .get(`/api/vault/${uploadedVaultId}/download`)
      .set('Authorization', `Bearer ${secondUserToken}`);
    expect(idorDownload.status).toBe(404);

    const idorDelete = await request(app)
      .delete(`/api/vault/${uploadedVaultId}`)
      .set('Authorization', `Bearer ${secondUserToken}`);
    expect(idorDelete.status).toBe(404);

    // Auto-reminder was generated for expiring upload
    const notifs = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${citizenToken}`);
    expect(notifs.status).toBe(200);
    expect(notifs.body.data.some((n: { title: string }) => n.title.includes('Test Receipt Scan'))).toBe(true);
  });

  it('supports My Drive folders, file rename/move, multi-file upload, and What’s Needed matching', async () => {
    // 1. Create folder + subfolder
    const parentFolder = await request(app)
      .post('/api/drive/folders')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({ name: 'Identity Papers', category: 'Identity Documents' });
    expect(parentFolder.status).toBe(201);
    const parentFolderId = parentFolder.body.data._id;

    const subFolder = await request(app)
      .post('/api/drive/folders')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({ name: 'Passport Proofs', parentId: parentFolderId, category: 'Identity Documents' });
    expect(subFolder.status).toBe(201);

    // 2. Rename & move existing uploaded file into subfolder
    const renameRes = await request(app)
      .patch(`/api/vault/${uploadedVaultId}`)
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({ title: 'Passport Address Proof Scan', folderId: subFolder.body.data._id });
    expect(renameRes.status).toBe(200);
    expect(renameRes.body.data.title).toBe('Passport Address Proof Scan');
    expect(renameRes.body.data.folderId).toBe(subFolder.body.data._id);

    // Reject upload missing required expiryDate
    const missingExpiry = await request(app)
      .post('/api/vault/upload')
      .set('Authorization', `Bearer ${citizenToken}`)
      .field('title', 'No Expiry File')
      .field('category', 'Identity Documents')
      .attach('file', VALID_PNG, { filename: 'noexp.png', contentType: 'image/png' });
    expect(missingExpiry.status).toBe(400);
    expect(missingExpiry.body.error.code).toBe('EXPIRY_DATE_REQUIRED');

    // 3. Multi-file upload (valid TXT + CSV) with expiry within 2 months
    const batchRes = await request(app)
      .post('/api/vault/upload-multiple')
      .set('Authorization', `Bearer ${citizenToken}`)
      .field('category', 'Personal Records')
      .field('expiryDate', new Date(Date.now() + 25 * 86400000).toISOString())
      .attach('files', Buffer.from('Sample citizen note text', 'utf8'), {
        filename: 'notes.txt',
        contentType: 'text/plain',
      })
      .attach('files', Buffer.from('doc,status\nPassport,pending\n', 'utf8'), {
        filename: 'summary.csv',
        contentType: 'text/csv',
      });
    expect(batchRes.status).toBe(201);
    expect(batchRes.body.data.length).toBe(2);
    expect(batchRes.body.expiryAlert.withinTwoMonths).toBe(true);

    // 4. Storage stats included in Drive listing
    const driveList = await request(app)
      .get('/api/vault')
      .set('Authorization', `Bearer ${citizenToken}`);
    expect(driveList.status).toBe(200);
    expect(driveList.body.storage.fileCount).toBe(3);
    expect(driveList.body.storage.folderCount).toBe(2);

    // 5. What's Needed? comparison against My Drive for Passport
    const reqCheck = await request(app)
      .get('/api/documents/passport/requirements-check')
      .set('Authorization', `Bearer ${citizenToken}`);
    expect(reqCheck.status).toBe(200);
    expect(reqCheck.body.data.requirements.length).toBeGreaterThanOrEqual(3);

    // Explicitly link uploaded file to first requirement
    const firstKey = reqCheck.body.data.requirements[0].key;
    const linkRes = await request(app)
      .put('/api/documents/passport/requirements-match')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({ requirementKey: firstKey, userDocumentId: uploadedVaultId });
    expect(linkRes.status).toBe(200);

    // IDOR: second user cannot link first user's file
    const idorLink = await request(app)
      .put('/api/documents/passport/requirements-match')
      .set('Authorization', `Bearer ${secondUserToken}`)
      .send({ requirementKey: firstKey, userDocumentId: uploadedVaultId });
    expect(idorLink.status).toBe(404);

    // Confirm linked requirement reports Available or Needs updating (never government-verified)
    const afterCheck = await request(app)
      .get('/api/documents/passport/requirements-check')
      .set('Authorization', `Bearer ${citizenToken}`);
    const linkedReq = afterCheck.body.data.requirements.find((r: { key: string }) => r.key === firstKey);
    expect(['available', 'needs_updating']).toContain(linkedReq.status);
    expect(linkedReq.matchedFile.verificationNote).toContain('not government-verified');
  });

  it('refreshes recommendations dynamically when user updates life events', async () => {
    const updateRes = await request(app)
      .put('/api/users/me')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({
        profile: {
          employmentStatus: 'business_owner',
          lifeEvents: ['starting_business'],
        },
      });
    expect(updateRes.status).toBe(200);

    const recs = await request(app)
      .get('/api/recommendations')
      .set('Authorization', `Bearer ${citizenToken}`);
    expect(recs.status).toBe(200);
    const slugs = recs.body.data.map((r: { documentId: { slug: string } }) => r.documentId.slug);
    expect(slugs).toContain('udyam-registration');
    expect(slugs).toContain('gst-registration');
  });

  it('supports uploading, streaming, validating, and removing a profile avatar', async () => {
    // Reject non-image uploads (e.g. text/plain)
    const badMime = await request(app)
      .post('/api/users/me/avatar')
      .set('Authorization', `Bearer ${citizenToken}`)
      .attach('avatar', Buffer.from('not an image', 'utf8'), {
        filename: 'fake.txt',
        contentType: 'text/plain',
      });
    expect(badMime.status).toBe(400);

    // Reject forged magic bytes claiming to be PNG
    const badBytes = await request(app)
      .post('/api/users/me/avatar')
      .set('Authorization', `Bearer ${citizenToken}`)
      .attach('avatar', Buffer.from('not really a png', 'utf8'), {
        filename: 'fake.png',
        contentType: 'image/png',
      });
    expect(badBytes.status).toBe(400);
    expect(badBytes.body.error.code).toBe('INVALID_IMAGE_CONTENT');

    // Valid PNG upload succeeds and returns avatarUrl
    const uploadRes = await request(app)
      .post('/api/users/me/avatar')
      .set('Authorization', `Bearer ${citizenToken}`)
      .attach('avatar', VALID_PNG, { filename: 'avatar.png', contentType: 'image/png' });
    expect(uploadRes.status).toBe(200);
    expect(uploadRes.body.data.avatarUrl).toMatch(/^\/api\/users\/[a-f0-9]+\/avatar\?v=\d+$/);

    // Streaming the avatar serves image/png with nosniff
    const streamRes = await request(app).get(uploadRes.body.data.avatarUrl);
    expect(streamRes.status).toBe(200);
    expect(streamRes.headers['content-type']).toBe('image/png');
    expect(streamRes.headers['x-content-type-options']).toBe('nosniff');

    // Removing the avatar clears avatarUrl and returns 404 on stream
    const delRes = await request(app)
      .delete('/api/users/me/avatar')
      .set('Authorization', `Bearer ${citizenToken}`);
    expect(delRes.status).toBe(200);
    expect(delRes.body.data.avatarUrl).toBe('');

    const afterDel = await request(app).get(uploadRes.body.data.avatarUrl);
    expect(afterDel.status).toBe(404);
  });
});
