import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  ageToAgeRange,
} from '../utils/validation.js';
import {
  generateAccessToken,
  issueRefreshToken,
  rotateRefreshToken,
  revokeRefreshToken,
  revokeSessionById,
  revokeAllUserRefreshTokens,
  verifyAccessToken,
  hashToken,
} from '../services/tokenService.js';
import { logAudit } from '../services/auditService.js';
import { syncRecommendationsForUser } from '../services/recommendationEngine.js';
import { publishMemberEvent } from '../services/memberEvents.js';
import { verifyTotpCode } from '../services/mfaService.js';

const REFRESH_COOKIE_NAME = 'ekatra_refresh';

function setRefreshCookie(res: Response, token: string, expiresAt: Date): void {
  const maxAge = Math.max(0, expiresAt.getTime() - Date.now());
  res.cookie(REFRESH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    expires: expiresAt,
    maxAge,
    path: '/api/auth',
  });
}

function clearRefreshCookie(res: Response): void {
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/api/auth',
  });
}

function serializeUser(user: InstanceType<typeof User>) {
  return {
    id: user._id.toString(),
    fullName: user.fullName,
    email: user.email,
    phone: user.phone || '',
    age: user.age,
    state: user.state,
    preferredLanguage: user.preferredLanguage,
    role: user.role,
    profile: user.profile,
    privacyConsentAt: user.privacyConsentAt,
    emailNotificationsEnabled: user.emailNotificationsEnabled,
    reminderDaysBeforeExpiry: user.reminderDaysBeforeExpiry,
    mfaEnabled: Boolean(user.mfaEnabled),
    avatarUrl: user.avatarStorageKey
      ? `/api/users/${user._id.toString()}/avatar?v=${user.updatedAt?.getTime() || 1}`
      : '',
    createdAt: user.createdAt,
  };
}

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = registerSchema.parse(req.body);
    const existing = await User.findOne({ email: data.email });
    if (existing) {
      throw new AppError('An account with this email already exists.', 409, 'EMAIL_EXISTS');
    }

    const passwordHash = await bcrypt.hash(data.password, 12);
    const user = await User.create({
      fullName: data.fullName,
      email: data.email,
      passwordHash,
      phone: data.phone,
      age: data.age,
      ageConsentAt: new Date(),
      accountStatus: 'active',
      state: data.state,
      preferredLanguage: data.preferredLanguage,
      role: 'citizen',
      profile: {
        ageRange: ageToAgeRange(data.age),
      },
      privacyConsentAt: new Date(),
    });

    const { rawToken, expiresAt, sessionId } = await issueRefreshToken(user._id.toString(), {
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });
    const accessToken = generateAccessToken({
      _id: user._id.toString(),
      email: user.email,
      role: user.role,
      sessionId,
    });
    setRefreshCookie(res, rawToken, expiresAt);

    await syncRecommendationsForUser(user);
    await logAudit({
      userId: user._id.toString(),
      action: 'AUTH_REGISTER',
      resourceType: 'User',
      resourceId: user._id.toString(),
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });
    publishMemberEvent({
      eventType: 'registered',
      userId: user._id.toString(),
      name: user.fullName,
      age: typeof user.age === 'number' ? user.age : null,
      accountStatus: user.accountStatus || 'active',
      joinedDate: user.createdAt,
    });

    res.status(201).json({
      success: true,
      data: {
        accessToken,
        user: serializeUser(user),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = loginSchema.parse(req.body);
    const user = await User.findOne({ email: data.email }).select('+passwordHash +mfaSecret');
    if (!user) {
      throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
    }

    const isMatch = await bcrypt.compare(data.password, user.passwordHash);
    if (!isMatch) {
      await logAudit({
        userId: user._id.toString(),
        action: 'AUTH_LOGIN_FAILED',
        resourceType: 'User',
        resourceId: user._id.toString(),
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      });
      throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
    }

    if (user.accountStatus === 'inactive') {
      throw new AppError('This account is inactive.', 403, 'ACCOUNT_INACTIVE');
    }

    if (user.mfaEnabled) {
      if (!data.mfaCode) {
        res.json({
          success: true,
          data: {
            requiresMfa: true,
          },
        });
        return;
      }
      if (!user.mfaSecret || !verifyTotpCode(user.mfaSecret, data.mfaCode)) {
        await logAudit({
          userId: user._id.toString(),
          action: 'AUTH_MFA_FAILED',
          resourceType: 'User',
          resourceId: user._id.toString(),
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
        });
        throw new AppError('Invalid 6-digit authenticator code.', 401, 'INVALID_MFA_CODE');
      }
    }

    const { rawToken, expiresAt, sessionId } = await issueRefreshToken(user._id.toString(), {
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });
    const accessToken = generateAccessToken({
      _id: user._id.toString(),
      email: user.email,
      role: user.role,
      sessionId,
    });
    setRefreshCookie(res, rawToken, expiresAt);

    await logAudit({
      userId: user._id.toString(),
      action: 'AUTH_LOGIN_SUCCESS',
      resourceType: 'User',
      resourceId: user._id.toString(),
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });
    publishMemberEvent({
      eventType: 'logged_in',
      userId: user._id.toString(),
      name: user.fullName,
      age: typeof user.age === 'number' ? user.age : null,
      accountStatus: user.accountStatus || 'active',
      joinedDate: user.createdAt,
    });

    res.json({
      success: true,
      data: {
        accessToken,
        user: serializeUser(user),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const rawCookie = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!rawCookie) {
      res.json({
        success: true,
        data: { authenticated: false, accessToken: null, user: null },
      });
      return;
    }

    const rotated = await rotateRefreshToken(rawCookie, {
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });
    if (!rotated) {
      clearRefreshCookie(res);
      throw new AppError('Session expired. Please sign in again.', 401, 'REFRESH_INVALID');
    }

    const user = await User.findById(rotated.userId);
    if (!user || user.accountStatus === 'inactive') {
      clearRefreshCookie(res);
      throw new AppError('User account is inactive or no longer exists.', 401, 'UNAUTHORIZED');
    }

    const accessToken = generateAccessToken({
      _id: user._id.toString(),
      email: user.email,
      role: user.role,
      sessionId: rotated.sessionId,
    });
    setRefreshCookie(res, rotated.newRawToken, rotated.expiresAt);

    res.json({
      success: true,
      data: {
        accessToken,
        user: serializeUser(user),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const rawCookie = req.cookies?.[REFRESH_COOKIE_NAME];
    if (rawCookie) {
      await revokeRefreshToken(rawCookie);
    }
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const payload = verifyAccessToken(authHeader.slice(7).trim());
        if (payload.sid) {
          await revokeSessionById(payload.sub, payload.sid);
        }
      } catch {
        // Ignore expired/invalid access token during logout
      }
    }
    clearRefreshCookie(res);
    res.json({ success: true, message: 'Signed out successfully.' });
  } catch (err) {
    next(err);
  }
}

export async function forgotPassword(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = forgotPasswordSchema.parse(req.body);
    const user = await User.findOne({ email: data.email });

    // Always return generic success message to prevent email enumeration
    let devResetToken: string | undefined;
    if (user) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      user.passwordResetTokenHash = hashToken(rawToken);
      user.passwordResetExpiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
      await user.save();

      await logAudit({
        userId: user._id.toString(),
        action: 'AUTH_PASSWORD_RESET_REQUESTED',
        resourceType: 'User',
        resourceId: user._id.toString(),
        ipAddress: req.ip,
      });

      // Only expose reset token in non-production development mode when no email provider is attached
      if (!env.isProd) {
        devResetToken = rawToken;
      }
    }

    res.json({
      success: true,
      message:
        'If an account exists for that email, a password reset instruction has been generated.',
      ...(devResetToken ? { devResetToken } : {}),
    });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = resetPasswordSchema.parse(req.body);
    const tokenHash = hashToken(data.token);

    const user = await User.findOne({
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: { $gt: new Date() },
    }).select('+passwordResetTokenHash +passwordResetExpiresAt +passwordHash');

    if (!user) {
      throw new AppError('Reset token is invalid or has expired.', 400, 'INVALID_RESET_TOKEN');
    }

    user.passwordHash = await bcrypt.hash(data.newPassword, 12);
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpiresAt = undefined;
    await user.save();

    await revokeAllUserRefreshTokens(user._id.toString());
    clearRefreshCookie(res);

    await logAudit({
      userId: user._id.toString(),
      action: 'AUTH_PASSWORD_RESET_COMPLETED',
      resourceType: 'User',
      resourceId: user._id.toString(),
      ipAddress: req.ip,
    });

    res.json({
      success: true,
      message: 'Your password has been updated. Please sign in with your new password.',
    });
  } catch (err) {
    next(err);
  }
}
