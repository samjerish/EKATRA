import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import http from 'http';
import fs from 'fs/promises';
import path from 'path';
import { createApp as createCitizenApp } from '../../server/src/app.js';
import {
  connectDatabase as connectCitizenDb,
  disconnectDatabase as disconnectCitizenDb,
} from '../../server/src/config/db.js';
import { seedDatabase as seedCitizenDb } from '../../server/src/seed/seed.js';
import { env as citizenEnv } from '../../server/src/config/env.js';
import { createAdminApp } from '../src/app.js';
import { connectAdminDatabase, disconnectAdminDatabase } from '../src/config/db.js';
import { seedAdminAccounts } from '../src/seed.js';
import { env as adminEnv } from '../src/config/env.js';

const VALID_PNG = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
  'hex',
);

describe('EKATRA Cloud Storage, User Isolation & Separate Admin Boundary (Tests 1–10)', () => {
  const citizenApp = createCitizenApp();
  const adminApp = createAdminApp();
  let citizenServer: http.Server;

  let userATokenDevice1 = '';
  let userATokenDevice2 = '';
  let userAId = '';
  const userADocIds: string[] = [];

  let userBToken = '';
  let userBDocId = '';

  let adminToken = '';

  beforeAll(async () => {
    process.env.MONGODB_URI = '';
    process.env.ADMIN_MONGODB_URI = '';
    process.env.USE_MEMORY_DB_FALLBACK = 'true';

    await connectCitizenDb();
    await seedCitizenDb({ quiet: true });

    // Start ephemeral HTTP server so admin-backend can call the restricted /api/internal/members endpoint
    citizenServer = http.createServer(citizenApp);
    await new Promise<void>((resolve) => {
      citizenServer.listen(0, '127.0.0.1', () => resolve());
    });
    const addr = citizenServer.address();
    const port = typeof addr === 'object' && addr ? addr.port : 5001;
    adminEnv.memberServiceUrl = `http://127.0.0.1:${port}`;
    adminEnv.internalServiceSecret = citizenEnv.internalServiceSecret;

    await connectAdminDatabase();
    await seedAdminAccounts();
  }, 60_000);

  afterAll(async () => {
    await new Promise<void>((resolve) => citizenServer.close(() => resolve()));
    await disconnectAdminDatabase();
    await disconnectCitizenDb();
    await fs
      .rm(path.resolve(citizenEnv.privateStorageDir), { recursive: true, force: true })
      .catch(() => {});
  });

  it('TEST 1: User A registers and uploads five documents', async () => {
    const reg = await request(citizenApp).post('/api/auth/register').send({
      fullName: 'User A Citizen',
      email: 'usera@ekatra.com',
      password: 'Password123',
      age: 25,
      phone: '+91 9800000011',
      state: 'Karnataka',
      preferredLanguage: 'English',
      privacyConsent: true,
    });
    expect(reg.status).toBe(201);
    userATokenDevice1 = reg.body.data.accessToken;
    userAId = reg.body.data.user.id;

    for (let i = 1; i <= 5; i++) {
      const up = await request(citizenApp)
        .post('/api/vault/upload')
        .set('Authorization', `Bearer ${userATokenDevice1}`)
        .set('User-Agent', 'Mozilla/5.0 (Macintosh) Chrome/131.0')
        .field('title', `User A Doc ${i}`)
        .field('category', 'Identity Documents')
        .field('expiryDate', new Date(Date.now() + 90 * 86400000).toISOString())
        .attach('file', VALID_PNG, { filename: `doc-${i}.png`, contentType: 'image/png' });
      expect(up.status).toBe(201);
      userADocIds.push(up.body.data._id);
    }
    expect(userADocIds).toHaveLength(5);
  });

  it('TEST 2: User A logs in on a different device and can access all five documents', async () => {
    const login2 = await request(citizenApp)
      .post('/api/auth/login')
      .set('User-Agent', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0) Safari/605.1')
      .send({ email: 'usera@ekatra.com', password: 'Password123' });
    expect(login2.status).toBe(200);
    userATokenDevice2 = login2.body.data.accessToken;

    const list = await request(citizenApp)
      .get('/api/vault')
      .set('Authorization', `Bearer ${userATokenDevice2}`);
    expect(list.status).toBe(200);
    expect(list.body.data).toHaveLength(5);

    const sessions = await request(citizenApp)
      .get('/api/users/sessions')
      .set('Authorization', `Bearer ${userATokenDevice2}`);
    expect(sessions.status).toBe(200);
    expect(sessions.body.data.length).toBeGreaterThanOrEqual(2);
  });

  it('TEST 3: User B registers and uploads separate documents', async () => {
    const regB = await request(citizenApp).post('/api/auth/register').send({
      fullName: 'User B Citizen',
      email: 'userb@ekatra.com',
      password: 'Password123',
      age: 34,
      phone: '+91 9800000012',
      state: 'Tamil Nadu',
      preferredLanguage: 'English',
      privacyConsent: true,
    });
    expect(regB.status).toBe(201);
    userBToken = regB.body.data.accessToken;

    const upB = await request(citizenApp)
      .post('/api/vault/upload')
      .set('Authorization', `Bearer ${userBToken}`)
      .field('title', 'User B Private Tax Record')
      .field('category', 'Financial Documents')
      .field('expiryDate', new Date(Date.now() + 90 * 86400000).toISOString())
      .attach('file', VALID_PNG, { filename: 'tax-b.png', contentType: 'image/png' });
    expect(upB.status).toBe(201);
    userBDocId = upB.body.data._id;
  });

  it('TEST 4 & TEST 7: User A cannot access or modify User B files or records (IDOR blocked)', async () => {
    const readB = await request(citizenApp)
      .get(`/api/vault/${userBDocId}`)
      .set('Authorization', `Bearer ${userATokenDevice1}`);
    expect(readB.status).toBe(404);

    const downloadB = await request(citizenApp)
      .get(`/api/vault/${userBDocId}/download`)
      .set('Authorization', `Bearer ${userATokenDevice1}`);
    expect(downloadB.status).toBe(404);

    const patchB = await request(citizenApp)
      .patch(`/api/vault/${userBDocId}`)
      .set('Authorization', `Bearer ${userATokenDevice1}`)
      .send({ title: 'Tampered' });
    expect(patchB.status).toBe(404);

    const delB = await request(citizenApp)
      .delete(`/api/vault/${userBDocId}`)
      .set('Authorization', `Bearer ${userATokenDevice1}`);
    expect(delB.status).toBe(404);
  });

  it('TEST 5: Administrator logs in and sees member directory with permitted fields ONLY', async () => {
    const adminLogin = await request(adminApp).post('/api/admin-auth/login').send({
      username: adminEnv.seedAdminUsername,
      password: adminEnv.seedAdminPassword,
    });
    expect(adminLogin.status).toBe(200);
    adminToken = adminLogin.body.data.accessToken;

    const dir = await request(adminApp)
      .get('/api/members')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(dir.status).toBe(200);
    expect(dir.body.data.stats.totalMembers).toBeGreaterThanOrEqual(2);

    const userARow = dir.body.data.members.find((m: { userId: string }) => m.userId === userAId);
    expect(userARow).toBeDefined();
    expect(Object.keys(userARow).sort()).toEqual([
      'accountStatus',
      'age',
      'joinedDate',
      'name',
      'userId',
    ]);
    expect(userARow.name).toBe('User A Citizen');
    expect(userARow.age).toBe(25);
    expect(userARow.email).toBeUndefined();
    expect(userARow.passwordHash).toBeUndefined();
  });

  it('TEST 6: Administrator attempts to access user My Drive API are denied', async () => {
    const adminDrive = await request(adminApp)
      .get('/api/vault')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminDrive.status).toBe(403);

    // Using the separate Admin JWT against the Citizen API is also rejected
    const crossServiceVault = await request(citizenApp)
      .get('/api/vault')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(crossServiceVault.status).toBe(401);
  });

  it('TEST 8: User logs out and revokes session; revoked session cannot access private resources', async () => {
    const logoutRes = await request(citizenApp)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${userATokenDevice2}`);
    expect(logoutRes.status).toBe(200);

    const afterRevoke = await request(citizenApp)
      .get('/api/vault')
      .set('Authorization', `Bearer ${userATokenDevice2}`);
    expect(afterRevoke.status).toBe(401);
    expect(afterRevoke.body.error.code).toBe('SESSION_REVOKED');

    // Device 1 session remains active
    const device1Ok = await request(citizenApp)
      .get('/api/vault')
      .set('Authorization', `Bearer ${userATokenDevice1}`);
    expect(device1Ok.status).toBe(200);
  });

  it('TEST 9: Deleted files are no longer accessible through previously issued download links', async () => {
    const targetId = userADocIds[0];
    const dlRes = await request(citizenApp)
      .get(`/api/vault/${targetId}/download`)
      .set('Authorization', `Bearer ${userATokenDevice1}`);
    expect(dlRes.status).toBe(200);
    const signedUrl = dlRes.body.data.url as string;

    const delRes = await request(citizenApp)
      .delete(`/api/vault/${targetId}`)
      .set('Authorization', `Bearer ${userATokenDevice1}`);
    expect(delRes.status).toBe(200);

    const afterDelStream = await request(citizenApp).get(signedUrl);
    expect(afterDelStream.status).toBe(404);
  });

  it('TEST 10: Multiple users access EKATRA simultaneously without data mixing', async () => {
    const [resA, resB] = await Promise.all([
      request(citizenApp).get('/api/vault').set('Authorization', `Bearer ${userATokenDevice1}`),
      request(citizenApp).get('/api/vault').set('Authorization', `Bearer ${userBToken}`),
    ]);
    expect(resA.status).toBe(200);
    expect(resB.status).toBe(200);

    const titlesA = resA.body.data.map((d: { title: string }) => d.title);
    const titlesB = resB.body.data.map((d: { title: string }) => d.title);

    expect(titlesA.every((t: string) => t.startsWith('User A'))).toBe(true);
    expect(titlesB).toEqual(['User B Private Tax Record']);
  });

  it('TEST 11: Supports dynamic Required Documents Management, diff preview, change history, and citizen notifications without deleting My Drive files', async () => {
    // 1. User A adds Passport to their checklist
    const docsRes = await request(citizenApp).get('/api/documents?limit=100');
    const passport = docsRes.body.data.find((d: { slug: string }) => d.slug === 'passport');
    expect(passport).toBeDefined();

    const addChecklist = await request(citizenApp)
      .post('/api/checklist')
      .set('Authorization', `Bearer ${userATokenDevice1}`)
      .send({ documentId: passport._id, lifeStage: 'turning_18', status: 'pending' });
    expect([200, 201]).toContain(addChecklist.status);

    // 2. Admin lists required documents
    const listReq = await request(adminApp)
      .get('/api/required-documents')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(listReq.status).toBe(200);
    const adminPassport = listReq.body.data.find((d: { slug: string }) => d.slug === 'passport');
    expect(adminPassport).toBeDefined();
    expect(adminPassport.items.length).toBeGreaterThanOrEqual(3);

    const updatedItems = [
      ...adminPassport.items.slice(1).map((i: Record<string, unknown>, idx: number) =>
        idx === 0 ? { ...i, mandatory: false, acceptedAlternatives: ['Utility Bill', 'Bank Passbook'] } : i,
      ),
      {
        key: 'req_new_police_clearance',
        label: 'Police Clearance Certificate (where applicable)',
        description: 'Required only for specific employment categories.',
        mandatory: false,
        acceptedAlternatives: ['Previous Passport'],
      },
    ];

    // 3. Preview diff before publishing
    const previewRes = await request(adminApp)
      .post(`/api/required-documents/${adminPassport._id}/preview`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ items: updatedItems });
    expect(previewRes.status).toBe(200);
    expect(previewRes.body.data.hasChanges).toBe(true);
    expect(previewRes.body.data.addedItems.length).toBe(1);
    expect(previewRes.body.data.removedItems.length).toBe(1);

    // 4. Unconfirmed publish is rejected
    const unconfirmed = await request(adminApp)
      .put(`/api/required-documents/${adminPassport._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ items: updatedItems, confirmed: false });
    expect(unconfirmed.status).toBe(400);

    // 5. Confirmed publish updates requirements, records history, and notifies User A
    const publishRes = await request(adminApp)
      .put(`/api/required-documents/${adminPassport._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        items: updatedItems,
        requirementsSourceLabel: 'Official Passport Seva portal.',
        requirementsSourceUrl: 'https://www.passportindia.gov.in/',
        lastVerifiedAt: '2026-12-23',
        verificationStatus: 'verified_source',
        confirmed: true,
      });
    expect(publishRes.status).toBe(200);
    expect(publishRes.body.data.notifiedUsersCount).toBeGreaterThanOrEqual(1);

    // 6. Change history recorded
    const histRes = await request(adminApp)
      .get(`/api/required-documents/${adminPassport._id}/history`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(histRes.status).toBe(200);
    expect(histRes.body.data.length).toBe(1);
    expect(histRes.body.data[0].adminUsername).toBe(adminEnv.seedAdminUsername);
    expect(histRes.body.data[0].officialSourceLabel).toBe('Official Passport Seva portal.');

    // 7. User A receives notification & What's Needed reflects updated metadata without losing My Drive files
    const notifRes = await request(citizenApp)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${userATokenDevice1}`);
    expect(notifRes.status).toBe(200);
    expect(
      notifRes.body.data.some((n: { title: string }) => n.title === 'Required Documents Updated'),
    ).toBe(true);

    const whatsNeeded = await request(citizenApp)
      .get('/api/documents/passport/requirements-check')
      .set('Authorization', `Bearer ${userATokenDevice1}`);
    expect(whatsNeeded.status).toBe(200);
    expect(whatsNeeded.body.data.document.requirementsSourceLabel).toBe(
      'Official Passport Seva portal.',
    );
    expect(whatsNeeded.body.data.document.requirementsUpdatedAt).toBeTruthy();
    expect(whatsNeeded.body.data.driveFiles.length).toBe(4);
  });

  it('TEST 12: Administrator can remove a citizen member and revoke their access', async () => {
    const delRes = await request(adminApp)
      .delete(`/api/members/${userAId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delRes.status).toBe(200);
    expect(delRes.body.data.userId).toBe(userAId);

    // Removed user no longer appears in directory and cannot access private routes
    const dirAfter = await request(adminApp)
      .get('/api/members')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(dirAfter.body.data.members.some((m: { userId: string }) => m.userId === userAId)).toBe(
      false,
    );

    const vaultAfter = await request(citizenApp)
      .get('/api/vault')
      .set('Authorization', `Bearer ${userATokenDevice1}`);
    expect(vaultAfter.status).toBe(401);
  });
});
