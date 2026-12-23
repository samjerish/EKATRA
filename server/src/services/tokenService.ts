import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { env } from '../config/env.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { UserRole } from '../models/User.js';

export interface AccessTokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  sid?: string;
  type: 'access';
}

export const hashToken = (token: string): string =>
  crypto.createHash('sha256').update(token).digest('hex');

export function parseDeviceInformation(userAgent?: string): string {
  if (!userAgent) return 'Unknown device';
  const ua = userAgent.toLowerCase();

  let os = 'Unknown OS';
  if (ua.includes('iphone')) os = 'iPhone (iOS)';
  else if (ua.includes('ipad')) os = 'iPad (iPadOS)';
  else if (ua.includes('android')) os = 'Android';
  else if (ua.includes('mac os') || ua.includes('macintosh')) os = 'macOS';
  else if (ua.includes('windows')) os = 'Windows';
  else if (ua.includes('linux')) os = 'Linux';

  let browser = 'Browser';
  if (ua.includes('edg/')) browser = 'Edge';
  else if (ua.includes('chrome/') && !ua.includes('edg/')) browser = 'Chrome';
  else if (ua.includes('safari/') && !ua.includes('chrome/')) browser = 'Safari';
  else if (ua.includes('firefox/')) browser = 'Firefox';
  else if (ua.includes('supertest') || ua.includes('node')) browser = 'API Client';

  return `${browser} on ${os}`;
}

export const generateAccessToken = (user: {
  _id: string;
  email: string;
  role: UserRole;
  sessionId?: string;
}): string => {
  const payload: AccessTokenPayload = {
    sub: user._id,
    email: user.email,
    role: user.role,
    sid: user.sessionId,
    type: 'access',
  };
  return jwt.sign(payload, env.jwtAccessSecret, {
    expiresIn: env.jwtAccessExpiresIn as jwt.SignOptions['expiresIn'],
  });
};

export const verifyAccessToken = (token: string): AccessTokenPayload => {
  const decoded = jwt.verify(token, env.jwtAccessSecret) as AccessTokenPayload;
  if (decoded.type !== 'access') {
    throw new Error('Invalid token type');
  }
  return decoded;
};

const DEVICE_SESSION_DAYS = Number(process.env.DEVICE_SESSION_DAYS) || 365;

export async function issueRefreshToken(
  userId: string,
  meta?: { userAgent?: string; ipAddress?: string; sessionId?: string },
): Promise<{ rawToken: string; expiresAt: Date; sessionId: string }> {
  const rawToken = crypto.randomBytes(48).toString('hex');
  const tokenHash = hashToken(rawToken);
  const sessionId = meta?.sessionId || uuidv4();
  const expiresAt = new Date(Date.now() + DEVICE_SESSION_DAYS * 24 * 60 * 60 * 1000);

  await RefreshToken.create({
    userId,
    sessionId,
    tokenHash,
    expiresAt,
    lastActiveAt: new Date(),
    userAgent: meta?.userAgent?.slice(0, 200),
    deviceInformation: parseDeviceInformation(meta?.userAgent),
    ipAddress: meta?.ipAddress,
  });

  return { rawToken, expiresAt, sessionId };
}

export async function rotateRefreshToken(
  rawToken: string,
  meta?: { userAgent?: string; ipAddress?: string },
): Promise<{ userId: string; newRawToken: string; expiresAt: Date; sessionId: string } | null> {
  const tokenHash = hashToken(rawToken);
  const existing = await RefreshToken.findOne({ tokenHash });

  if (!existing || existing.revokedAt || existing.expiresAt < new Date()) {
    return null;
  }

  // Update the existing session record in place with a rotated token hash
  const newRawToken = crypto.randomBytes(48).toString('hex');
  const expiresAt = new Date(Date.now() + DEVICE_SESSION_DAYS * 24 * 60 * 60 * 1000);

  existing.tokenHash = hashToken(newRawToken);
  existing.expiresAt = expiresAt;
  existing.lastActiveAt = new Date();
  if (meta?.userAgent) {
    existing.userAgent = meta.userAgent.slice(0, 200);
    existing.deviceInformation = parseDeviceInformation(meta.userAgent);
  }
  if (meta?.ipAddress) {
    existing.ipAddress = meta.ipAddress;
  }
  await existing.save();

  return {
    userId: existing.userId.toString(),
    newRawToken,
    expiresAt,
    sessionId: existing.sessionId,
  };
}

export async function revokeRefreshToken(rawToken: string): Promise<void> {
  const tokenHash = hashToken(rawToken);
  await RefreshToken.updateOne({ tokenHash }, { $set: { revokedAt: new Date() } });
}

export async function revokeSessionById(userId: string, sessionId: string): Promise<boolean> {
  const res = await RefreshToken.updateOne(
    { userId, sessionId, revokedAt: { $exists: false } },
    { $set: { revokedAt: new Date() } },
  );
  return res.modifiedCount > 0;
}

export async function revokeOtherUserSessions(
  userId: string,
  currentSessionId?: string,
): Promise<number> {
  const filter: Record<string, unknown> = { userId, revokedAt: { $exists: false } };
  if (currentSessionId) {
    filter.sessionId = { $ne: currentSessionId };
  }
  const res = await RefreshToken.updateMany(filter, { $set: { revokedAt: new Date() } });
  return res.modifiedCount;
}

export async function revokeAllUserRefreshTokens(userId: string): Promise<void> {
  await RefreshToken.updateMany(
    { userId, revokedAt: { $exists: false } },
    { $set: { revokedAt: new Date() } },
  );
}
