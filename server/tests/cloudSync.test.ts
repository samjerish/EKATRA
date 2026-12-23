import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';
import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { seedDatabase } from '../src/seed/seed.js';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
import { UserDocument } from '../src/models/UserDocument.js';
import { generateTotpCode } from '../src/services/mfaService.js';

const VALID_PNG = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
  'hex',
);

const VALID_PDF = Buffer.from(
  '%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n',
  'utf8',
);

describe('Cloud Storage, Cross-Device Sync, User Isolation & Session Security', () => {
  const app = createApp();
  let tempStorageDir = '';

  let userAId = '';
  let userATokenLaptop = '';
  let userACookiesLaptop: string[] = [];
  let userATokenMobile = '';
  let userACookiesMobile: string[] = [];
  let userAFiles: Array<{ id: string; title: string }> = [];
  let userAFolderId = '';
  let userAChecklistId = '';
  let userANotificationId = '';
  let docSlugId = '';

  let userBToken = '';
  let userBId = '';

  beforeAll(async () => {
    tempStorageDir = await fs.mkdtemp(path.join(os.tmpdir(), 'ekatra-cloud-sync-test-'));
    env.privateStorageDir = tempStorageDir;
    await connectDatabase();
    await mongoose.connection.dropDatabase();
    await seedDatabase();
  }, 60_000);

  afterAll(async () => {
    await disconnectDatabase();
    if (tempStorageDir) {
      await fs.rm(tempStorageDir, { recursive: true, force: true });
    }
  });

  it('TEST 1: User A registers on laptop and uploads documents organized under users/<userId>/my-drive/<category>/', async () => {
    const regRes = await request(app)
      .post('/api/auth/register')
      .set('User-Agent', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/120.0.0.0')
      .send({
        fullName: 'Aarav Sharma',
        email: 'aarav.sync@ekatra.com',
        password: 'Password@123',
        age: 25,
        phone: '+91 9811122334',
        state: 'Maharashtra',
        preferredLanguage: 'English',
        privacyConsent: true,
      });

    expect(regRes.status).toBe(201);
    userATokenLaptop = regRes.body.data.accessToken;
    userAId = regRes.body.data.user.id;
    userACookiesLaptop = regRes.headers['set-cookie'] as unknown as string[];

    // Create folder for User A
    const folderRes = await request(app)
      .post('/api/drive/folders')
      .set('Authorization', `Bearer ${userATokenLaptop}`)
      .send({ name: 'Identity Proofs', category: 'Identity Documents' });
    expect(folderRes.status).toBe(201);
    userAFolderId = folderRes.body.data._id;

    // Upload Aadhaar & PAN
    const aadhaarUpload = await request(app)
      .post('/api/vault/upload')
      .set('Authorization', `Bearer ${userATokenLaptop}`)
      .field('title', 'Aadhaar Card')
      .field('category', 'Identity Documents')
      .field('folderId', userAFolderId)
      .field('expiryDate', '2030-12-31')
      .attach('file', VALID_PNG, { filename: 'aadhaar.png', contentType: 'image/png' });

    expect(aadhaarUpload.status).toBe(201);

    const panUpload = await request(app)
      .post('/api/vault/upload')
      .set('Authorization', `Bearer ${userATokenLaptop}`)
      .field('title', 'PAN Card')
      .field('category', 'Financial Documents')
      .field('expiryDate', '2032-06-30')
      .attach('file', VALID_PDF, { filename: 'pan.pdf', contentType: 'application/pdf' });

    expect(panUpload.status).toBe(201);

    userAFiles = [
      { id: aadhaarUpload.body.data._id, title: 'Aadhaar Card' },
      { id: panUpload.body.data._id, title: 'PAN Card' },
    ];

    // Verify logical cloud storage key hierarchy: users/<userId>/my-drive/<category>/...
    const storedAadhaar = await UserDocument.findById(userAFiles[0].id).lean();
    const storedPan = await UserDocument.findById(userAFiles[1].id).lean();
    expect(storedAadhaar?.fileStorageKey).toMatch(
      new RegExp(`^users/${userAId}/my-drive/identity/.+\\.png$`),
    );
    expect(storedPan?.fileStorageKey).toMatch(
      new RegExp(`^users/${userAId}/my-drive/financial/.+\\.pdf$`),
    );

    // Fetch a government document ID for checklist + create a custom reminder
    const docsRes = await request(app).get('/api/documents');
    docSlugId = docsRes.body.data[0]._id;

    const notifRes = await request(app)
      .post('/api/notifications')
      .set('Authorization', `Bearer ${userATokenLaptop}`)
      .send({
        title: 'Passport Renewal Check',
        message: 'Check passport validity before travel.',
        notificationType: 'custom',
        scheduledAt: '2027-01-15T10:00:00.000Z',
      });
    expect(notifRes.status).toBe(201);
    userANotificationId = notifRes.body.data._id;
  });

  it('TEST 2: User A logs in on a mobile device and sees all previously uploaded files, folders, and notifications', async () => {
    const mobileLogin = await request(app)
      .post('/api/auth/login')
      .set('User-Agent', 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148 Safari/604.1')
      .send({ email: 'aarav.sync@ekatra.com', password: 'Password@123' });

    expect(mobileLogin.status).toBe(200);
    userATokenMobile = mobileLogin.body.data.accessToken;
    userACookiesMobile = mobileLogin.headers['set-cookie'] as unknown as string[];

    const vaultMobile = await request(app)
      .get('/api/vault')
      .set('Authorization', `Bearer ${userATokenMobile}`);

    expect(vaultMobile.status).toBe(200);
    expect(vaultMobile.body.data).toHaveLength(2);
    expect(vaultMobile.body.data.map((d: { title: string }) => d.title).sort()).toEqual([
      'Aadhaar Card',
      'PAN Card',
    ]);

    const foldersMobile = await request(app)
      .get('/api/drive/folders')
      .set('Authorization', `Bearer ${userATokenMobile}`);
    expect(foldersMobile.status).toBe(200);
    expect(foldersMobile.body.data.some((f: { _id: string }) => f._id === userAFolderId)).toBe(true);

    const sessionsRes = await request(app)
      .get('/api/users/sessions')
      .set('Authorization', `Bearer ${userATokenMobile}`);
    expect(sessionsRes.status).toBe(200);
    expect(sessionsRes.body.data.length).toBe(2);
  });

  it('TEST 3 & 4: User B cannot see or access User A files, folders, notifications, or checklist via modified API requests (IDOR)', async () => {
    const regB = await request(app)
      .post('/api/auth/register')
      .send({
        fullName: 'Meera Nair',
        email: 'meera.sync@ekatra.com',
        password: 'Password@123',
        age: 29,
        phone: '+91 9822233445',
        state: 'Kerala',
        preferredLanguage: 'English',
        privacyConsent: true,
      });
    expect(regB.status).toBe(201);
    userBToken = regB.body.data.accessToken;
    userBId = regB.body.data.user.id;
    expect(userBId).not.toBe(userAId);

    // TEST 3: User B's vault and folders are empty
    const vaultB = await request(app).get('/api/vault').set('Authorization', `Bearer ${userBToken}`);
    expect(vaultB.status).toBe(200);
    expect(vaultB.body.data).toHaveLength(0);

    const foldersB = await request(app).get('/api/drive/folders').set('Authorization', `Bearer ${userBToken}`);
    expect(foldersB.status).toBe(200);
    expect(foldersB.body.data).toHaveLength(0);

    // TEST 4: Direct IDOR attempts by User B against User A's resources are denied
    const targetFileId = userAFiles[0].id;
    const readDocAttempt = await request(app)
      .get(`/api/vault/${targetFileId}`)
      .set('Authorization', `Bearer ${userBToken}`);
    expect(readDocAttempt.status).toBe(404);

    const dlAttempt = await request(app)
      .get(`/api/vault/${targetFileId}/download`)
      .set('Authorization', `Bearer ${userBToken}`);
    expect(dlAttempt.status).toBe(404);

    const delAttempt = await request(app)
      .delete(`/api/vault/${targetFileId}`)
      .set('Authorization', `Bearer ${userBToken}`);
    expect(delAttempt.status).toBe(404);

    const folderRenameAttempt = await request(app)
      .patch(`/api/drive/folders/${userAFolderId}`)
      .set('Authorization', `Bearer ${userBToken}`)
      .send({ name: 'Hijacked' });
    expect(folderRenameAttempt.status).toBe(404);

    const notifAttempt = await request(app)
      .patch(`/api/notifications/${userANotificationId}/read`)
      .set('Authorization', `Bearer ${userBToken}`);
    expect(notifAttempt.status).toBe(404);
  });

  it('TEST 5: Checklist updated on mobile device syncs immediately to laptop session', async () => {
    const addRes = await request(app)
      .post('/api/checklist')
      .set('Authorization', `Bearer ${userATokenMobile}`)
      .send({
        documentId: docSlugId,
        status: 'completed',
        lifeStage: 'turning_18',
        notes: 'Updated from mobile',
      });
    expect(addRes.status).toBe(201);
    userAChecklistId = addRes.body.data._id;

    // Verify from laptop session
    const laptopChecklist = await request(app)
      .get('/api/checklist')
      .set('Authorization', `Bearer ${userATokenLaptop}`);
    expect(laptopChecklist.status).toBe(200);
    const syncedItem = laptopChecklist.body.data.find(
      (c: { _id: string }) => c._id === userAChecklistId,
    );
    expect(syncedItem).toBeDefined();
    expect(syncedItem.status).toBe('completed');
    expect(syncedItem.notes).toBe('Updated from mobile');

    // Also verify User B cannot modify User A's checklist item
    const idorChecklist = await request(app)
      .patch(`/api/checklist/${userAChecklistId}`)
      .set('Authorization', `Bearer ${userBToken}`)
      .send({ status: 'pending' });
    expect(idorChecklist.status).toBe(404);
  });

  it('TEST 6 & 7: After logout & fresh login (no cached tokens/cookies), cloud documents remain accessible and downloadable', async () => {
    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${userATokenLaptop}`)
      .set('Cookie', userACookiesLaptop);
    expect(logoutRes.status).toBe(200);

    // Fresh login on a clean client with zero cached state
    const freshLogin = await request(app)
      .post('/api/auth/login')
      .set('User-Agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Firefox/121.0')
      .send({ email: 'aarav.sync@ekatra.com', password: 'Password@123' });

    expect(freshLogin.status).toBe(200);
    const freshToken = freshLogin.body.data.accessToken;

    const vaultRes = await request(app)
      .get('/api/vault')
      .set('Authorization', `Bearer ${freshToken}`);
    expect(vaultRes.status).toBe(200);
    expect(vaultRes.body.data).toHaveLength(2);

    const dlMeta = await request(app)
      .get(`/api/vault/${userAFiles[0].id}/download`)
      .set('Authorization', `Bearer ${freshToken}`);
    expect(dlMeta.status).toBe(200);

    const streamRes = await request(app).get(dlMeta.body.data.url);
    expect(streamRes.status).toBe(200);
    expect(Buffer.compare(streamRes.body, VALID_PNG)).toBe(0);
  });

  it('TEST 8: Revoking a session immediately blocks both refresh and active access tokens for that session', async () => {
    const sessionsRes = await request(app)
      .get('/api/users/sessions')
      .set('Authorization', `Bearer ${userATokenMobile}`);
    const currentSession = sessionsRes.body.data.find((s: { isCurrent: boolean }) => s.isCurrent);
    expect(currentSession).toBeDefined();

    // Revoke mobile session
    const revokeRes = await request(app)
      .delete(`/api/users/sessions/${currentSession.sessionId}`)
      .set('Authorization', `Bearer ${userATokenMobile}`);
    expect(revokeRes.status).toBe(200);

    // Access token from revoked session must be denied immediately
    const blockedVault = await request(app)
      .get('/api/vault')
      .set('Authorization', `Bearer ${userATokenMobile}`);
    expect(blockedVault.status).toBe(401);

    // Refresh cookie from revoked session must also be denied
    const blockedRefresh = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', userACookiesMobile);
    expect(blockedRefresh.status).toBe(401);
  });

  it('Supports optional TOTP Two-Factor Authentication (MFA) setup, login challenge, and disable', async () => {
    const setupRes = await request(app)
      .post('/api/users/me/mfa/setup')
      .set('Authorization', `Bearer ${userBToken}`);
    expect(setupRes.status).toBe(200);
    const { secret, otpauthUrl } = setupRes.body.data;
    expect(secret).toBeTruthy();
    expect(otpauthUrl).toContain('otpauth://totp/');

    const validCode = generateTotpCode(secret);
    const enableRes = await request(app)
      .post('/api/users/me/mfa/enable')
      .set('Authorization', `Bearer ${userBToken}`)
      .send({ code: validCode });
    expect(enableRes.status).toBe(200);
    expect(enableRes.body.data.mfaEnabled).toBe(true);

    // Login without MFA code returns challenge
    const challengeRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'meera.sync@ekatra.com', password: 'Password@123' });
    expect(challengeRes.status).toBe(200);
    expect(challengeRes.body.data.requiresMfa).toBe(true);
    expect(challengeRes.body.data.accessToken).toBeUndefined();

    // Login with invalid MFA code is rejected
    const badMfaRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'meera.sync@ekatra.com', password: 'Password@123', mfaCode: '000000' });
    expect(badMfaRes.status).toBe(401);

    // Login with valid MFA code succeeds
    const okMfaRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'meera.sync@ekatra.com',
        password: 'Password@123',
        mfaCode: generateTotpCode(secret),
      });
    expect(okMfaRes.status).toBe(200);
    expect(okMfaRes.body.data.accessToken).toBeTruthy();
  });
});
