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
});
