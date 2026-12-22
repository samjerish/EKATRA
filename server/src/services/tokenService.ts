import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { UserRole } from '../models/User.js';

export interface AccessTokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  type: 'access';
}

export const hashToken = (token: string): string =>
  crypto.createHash('sha256').update(token).digest('hex');

export const generateAccessToken = (user: {
  _id: string;
  email: string;
  role: UserRole;
}): string => {
  const payload: AccessTokenPayload = {
    sub: user._id,
    email: user.email,
    role: user.role,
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
  meta?: { userAgent?: string; ipAddress?: string },
): Promise<{ rawToken: string; expiresAt: Date }> {
  const rawToken = crypto.randomBytes(48).toString('hex');
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + DEVICE_SESSION_DAYS * 24 * 60 * 60 * 1000);

  await RefreshToken.create({
    userId,
    tokenHash,
    expiresAt,
    userAgent: meta?.userAgent?.slice(0, 200),
    ipAddress: meta?.ipAddress,
  });

  return { rawToken, expiresAt };
}

export async function rotateRefreshToken(
  rawToken: string,
  meta?: { userAgent?: string; ipAddress?: string },
): Promise<{ userId: string; newRawToken: string; expiresAt: Date } | null> {
  const tokenHash = hashToken(rawToken);
  const existing = await RefreshToken.findOne({ tokenHash });

  if (!existing || existing.revokedAt || existing.expiresAt < new Date()) {
    return null;
  }

  existing.revokedAt = new Date();
  await existing.save();

  const { rawToken: newRawToken, expiresAt } = await issueRefreshToken(
    existing.userId.toString(),
    meta,
  );

  return { userId: existing.userId.toString(), newRawToken, expiresAt };
}

export async function revokeRefreshToken(rawToken: string): Promise<void> {
  const tokenHash = hashToken(rawToken);
  await RefreshToken.updateOne({ tokenHash }, { $set: { revokedAt: new Date() } });
}

export async function revokeAllUserRefreshTokens(userId: string): Promise<void> {
  await RefreshToken.updateMany(
    { userId, revokedAt: { $exists: false } },
    { $set: { revokedAt: new Date() } },
  );
}
