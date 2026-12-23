import bcrypt from 'bcryptjs';
import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { User, IUser } from '../models/User.js';
import {
  buildOtpAuthUrl,
  generateBase32Secret,
  verifyTotpCode,
} from '../services/mfaService.js';
import { UserChecklist } from '../models/UserChecklist.js';
import { GovernmentDocument } from '../models/GovernmentDocument.js';
import { UserDocument } from '../models/UserDocument.js';
import { Notification } from '../models/Notification.js';
import { DriveFolder } from '../models/DriveFolder.js';
import { RequirementMatch } from '../models/RequirementMatch.js';
import { UserRecommendation } from '../models/UserRecommendation.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { updateProfileSchema, ageToAgeRange } from '../utils/validation.js';
import { syncRecommendationsForUser } from '../services/recommendationEngine.js';
import {
  deletePrivateFile,
  readPrivateFile,
  storePrivateFile,
} from '../services/storageService.js';
import { verifyFileMagicBytes } from '../middleware/upload.js';
import { logAudit } from '../services/auditService.js';
import { AppError, isValidObjectId } from '../utils/errors.js';

const AVATAR_ALLOWED_MIMES = new Set(['image/jpeg', 'image/png']);
const AVATAR_MAX_BYTES = 5 * 1024 * 1024;

function formatUserResponse(user: IUser) {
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

export async function getMe(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    res.json({
      success: true,
      data: formatUserResponse(req.user!),
    });
  } catch (err) {
    next(err);
  }
}

export async function updateMe(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = updateProfileSchema.parse(req.body);
    const user = await User.findById(req.userId);
    if (!user) {
      throw new AppError('User not found', 404, 'NOT_FOUND');
    }

    const ageChanged = data.age !== undefined && data.age !== user.age;
    if (data.fullName !== undefined) user.fullName = data.fullName;
    if (data.phone !== undefined) user.phone = data.phone || undefined;
    if (data.age !== undefined) user.age = data.age;
    if (data.state !== undefined) user.state = data.state;
    if (data.preferredLanguage !== undefined) user.preferredLanguage = data.preferredLanguage;
    if (data.emailNotificationsEnabled !== undefined) {
      user.emailNotificationsEnabled = data.emailNotificationsEnabled;
    }
    if (data.reminderDaysBeforeExpiry !== undefined) {
      user.reminderDaysBeforeExpiry = data.reminderDaysBeforeExpiry;
    }
    if (data.profile) {
      user.profile = {
        ...user.profile,
        ...data.profile,
      };
    }
    if (ageChanged && data.age !== undefined) {
      user.profile = {
        ...user.profile,
        ageRange: ageToAgeRange(data.age),
      };
    }

    await user.save();
    await syncRecommendationsForUser(user);

    res.json({
      success: true,
      data: formatUserResponse(user),
    });
  } catch (err) {
    next(err);
  }
}

export async function uploadAvatar(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const file = req.file;
    if (!file) {
      throw new AppError('Please choose a JPG or PNG image to upload.', 400, 'FILE_REQUIRED');
    }
    if (!AVATAR_ALLOWED_MIMES.has(file.mimetype)) {
      throw new AppError('Profile image must be a JPG or PNG file.', 400, 'INVALID_AVATAR_TYPE');
    }
    if (file.size > AVATAR_MAX_BYTES) {
      throw new AppError('Profile image must be 5 MB or smaller.', 400, 'AVATAR_TOO_LARGE');
    }
    if (!verifyFileMagicBytes(file.buffer, file.mimetype)) {
      throw new AppError(
        'Uploaded file content does not match a valid JPG or PNG image.',
        400,
        'INVALID_IMAGE_CONTENT',
      );
    }

    const user = await User.findById(req.userId);
    if (!user) {
      throw new AppError('User not found', 404, 'NOT_FOUND');
    }

    const oldKey = user.avatarStorageKey;
    const { storageKey } = await storePrivateFile({
      userId: user._id.toString(),
      buffer: file.buffer,
      mimeType: file.mimetype,
      area: 'profile',
    });

    user.avatarStorageKey = storageKey;
    await user.save();

    if (oldKey) {
      await deletePrivateFile(oldKey).catch(() => {});
    }

    res.json({
      success: true,
      data: formatUserResponse(user),
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteAvatar(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      throw new AppError('User not found', 404, 'NOT_FOUND');
    }

    const oldKey = user.avatarStorageKey;
    if (oldKey) {
      user.avatarStorageKey = undefined;
      await user.save();
      await deletePrivateFile(oldKey).catch(() => {});
    }

    res.json({
      success: true,
      data: formatUserResponse(user),
    });
  } catch (err) {
    next(err);
  }
}

export async function streamAvatar(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      throw new AppError('Invalid user id', 400, 'INVALID_ID');
    }

    const user = await User.findById(id).select('avatarStorageKey').lean();
    if (!user || !user.avatarStorageKey) {
      throw new AppError('Profile image not found', 404, 'NOT_FOUND');
    }

    const buffer = await readPrivateFile(user.avatarStorageKey);
    const mimeType = user.avatarStorageKey.toLowerCase().endsWith('.png')
      ? 'image/png'
      : 'image/jpeg';

    res.setHeader('Content-Type', mimeType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, max-age=300');
    res.setHeader('Content-Disposition', 'inline');
    res.send(buffer);
  } catch (err) {
    next(err);
  }
}

export async function getDashboardSummary(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.userId!;
    const now = new Date();
    const soonDate = new Date(now.getTime() + (req.user?.reminderDaysBeforeExpiry || 60) * 86400000);

    const [
      checklistItems,
      publishedDocs,
      vaultDocs,
      recommendations,
      upcomingReminders,
      unreadNotificationsCount,
    ] = await Promise.all([
      UserChecklist.find({ userId }).populate({
        path: 'documentId',
        select: 'name slug categoryId hasExpiry',
        populate: { path: 'categoryId', select: 'name slug' },
      }),
      GovernmentDocument.find({ publishedStatus: 'published' }).select('_id').lean(),
      UserDocument.find({ userId }).sort({ uploadedAt: -1 }).lean(),
      UserRecommendation.find({ userId, status: 'active' })
        .populate({
          path: 'documentId',
          populate: { path: 'categoryId', select: 'name slug icon' },
        })
        .sort({ createdAt: -1 })
        .limit(4),
      Notification.find({ userId, readAt: { $exists: false } })
        .sort({ scheduledAt: 1 })
        .limit(5)
        .lean(),
      Notification.countDocuments({ userId, readAt: { $exists: false } }),
    ]);

    const statusByDocId = new Map<string, string>();
    const customItems = [];
    for (const item of checklistItems) {
      if (item.isCustom) {
        customItems.push(item);
      } else if (item.documentId) {
        const docRef = item.documentId as { _id?: { toString: () => string } };
        const idStr = docRef._id ? docRef._id.toString() : String(item.documentId);
        statusByDocId.set(idStr, item.status);
      }
    }

    let totalRequired = 0;
    let completedCount = 0;

    for (const doc of publishedDocs) {
      const status = statusByDocId.get(doc._id.toString()) || 'pending';
      if (status !== 'not_applicable') {
        totalRequired += 1;
        if (status === 'completed') completedCount += 1;
      }
    }

    for (const custom of customItems) {
      if (custom.status !== 'not_applicable') {
        totalRequired += 1;
        if (custom.status === 'completed') completedCount += 1;
      }
    }

    const pendingCount = Math.max(0, totalRequired - completedCount);
    const completionPercentage =
      totalRequired > 0 ? Math.round((completedCount / totalRequired) * 100) : 0;

    const expiringDocs = vaultDocs.filter(
      (d) => d.expiryDate && new Date(d.expiryDate) >= now && new Date(d.expiryDate) <= soonDate,
    );
    const expiredDocs = vaultDocs.filter((d) => d.expiryDate && new Date(d.expiryDate) < now);

    res.json({
      success: true,
      data: {
        stats: {
          totalRequired,
          completed: completedCount,
          pending: pendingCount,
          expiringSoon: expiringDocs.length,
          expired: expiredDocs.length,
          vaultCount: vaultDocs.length,
          completionPercentage,
          unreadNotificationsCount,
        },
        recentDocuments: vaultDocs.slice(0, 5),
        expiringDocuments: [...expiredDocs, ...expiringDocs].slice(0, 4),
        recommendations,
        upcomingReminders,
      },
    });
  } catch (err) {
    next(err);
  }
}

import {
  revokeOtherUserSessions,
  revokeSessionById,
} from '../services/tokenService.js';

export async function listSessions(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.userId!;
    const sessions = await RefreshToken.find({
      userId,
      revokedAt: { $exists: false },
      expiresAt: { $gt: new Date() },
    })
      .select('sessionId deviceInformation userAgent ipAddress lastActiveAt createdAt expiresAt')
      .sort({ lastActiveAt: -1 })
      .lean();

    res.json({
      success: true,
      data: sessions.map((s) => ({
        sessionId: s.sessionId,
        deviceInformation: s.deviceInformation || 'Web session',
        ipAddress: s.ipAddress || '',
        lastActiveAt: s.lastActiveAt || s.createdAt,
        createdAt: s.createdAt,
        expiresAt: s.expiresAt,
        isCurrent: Boolean(req.sessionId && s.sessionId === req.sessionId),
      })),
    });
  } catch (err) {
    next(err);
  }
}

export async function revokeSession(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.userId!;
    const { sessionId } = req.params;
    const revoked = await revokeSessionById(userId, sessionId);
    if (!revoked) {
      throw new AppError('Session not found or already revoked.', 404, 'NOT_FOUND');
    }

    await logAudit({
      userId,
      action: 'USER_SESSION_REVOKED',
      resourceType: 'RefreshToken',
      resourceId: sessionId,
      ipAddress: req.ip,
    });

    res.json({ success: true, message: 'Device session revoked.' });
  } catch (err) {
    next(err);
  }
}

export async function revokeOtherSessions(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.userId!;
    const count = await revokeOtherUserSessions(userId, req.sessionId);

    await logAudit({
      userId,
      action: 'USER_OTHER_SESSIONS_REVOKED',
      resourceType: 'User',
      resourceId: userId,
      ipAddress: req.ip,
    });

    res.json({
      success: true,
      message: `${count} other session(s) signed out.`,
      revokedCount: count,
    });
  } catch (err) {
    next(err);
  }
}

export async function exportMyData(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.userId!;
    const [user, folders, files, checklist, notifications] = await Promise.all([
      User.findById(userId).lean(),
      DriveFolder.find({ userId }).lean(),
      UserDocument.find({ userId }).lean(),
      UserChecklist.find({ userId }).populate('documentId', 'name slug').lean(),
      Notification.find({ userId }).lean(),
    ]);

    if (!user) {
      throw new AppError('User not found', 404, 'NOT_FOUND');
    }

    await logAudit({
      userId,
      action: 'USER_DATA_EXPORTED',
      resourceType: 'User',
      resourceId: userId,
      ipAddress: req.ip,
    });

    res.setHeader('Content-Disposition', 'attachment; filename="ekatra-personal-data-export.json"');
    res.json({
      exportedAt: new Date().toISOString(),
      notice:
        'All documents and personal content in EKATRA are localized strictly to your account.',
      account: {
        userId: user._id.toString(),
        fullName: user.fullName,
        email: user.email,
        age: user.age ?? null,
        state: user.state,
        preferredLanguage: user.preferredLanguage,
        accountStatus: user.accountStatus,
        createdAt: user.createdAt,
      },
      folders: folders.map((f) => ({
        id: f._id.toString(),
        name: f.name,
        category: f.category,
        parentId: f.parentId ? f.parentId.toString() : null,
        createdAt: f.createdAt,
      })),
      myDriveFiles: files.map((d) => ({
        id: d._id.toString(),
        title: d.title,
        originalFilename: d.originalFilename,
        category: d.category,
        mimeType: d.mimeType,
        fileSize: d.fileSize,
        expiryDate: d.expiryDate,
        uploadedAt: d.uploadedAt,
      })),
      checklist: checklist.map((c) => ({
        id: c._id.toString(),
        document: c.customTitle || (c.documentId as { name?: string })?.name || 'Document',
        lifeStage: c.lifeStage,
        status: c.status,
        updatedAt: c.updatedAt,
      })),
      notificationsCount: notifications.length,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * DPDP Act right to erasure: permanently delete user account, checklist, notifications,
 * recommendations, refresh tokens, and all privately stored files.
 */
export async function deleteMe(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.userId!;
    const [currentUser, userDocs] = await Promise.all([
      User.findById(userId).select('avatarStorageKey').lean(),
      UserDocument.find({ userId }),
    ]);

    if (currentUser?.avatarStorageKey) {
      await deletePrivateFile(currentUser.avatarStorageKey).catch(() => {});
    }

    for (const doc of userDocs) {
      await deletePrivateFile(doc.fileStorageKey);
      for (const prev of doc.previousVersions) {
        await deletePrivateFile(prev.fileStorageKey);
      }
    }

    await Promise.all([
      UserDocument.deleteMany({ userId }),
      DriveFolder.deleteMany({ userId }),
      RequirementMatch.deleteMany({ userId }),
      UserChecklist.deleteMany({ userId }),
      Notification.deleteMany({ userId }),
      UserRecommendation.deleteMany({ userId }),
      RefreshToken.deleteMany({ userId }),
      User.findByIdAndDelete(userId),
    ]);

    await logAudit({
      action: 'USER_ACCOUNT_DELETED',
      resourceType: 'User',
      resourceId: userId,
      ipAddress: req.ip,
    });

    res.clearCookie('ekatra_refresh', { path: '/api/auth' });
    res.json({ success: true, message: 'Your account and stored documents have been permanently deleted.' });
  } catch (err) {
    next(err);
  }
}

export async function setupMfa(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await User.findById(req.userId).select('+mfaSecret');
    if (!user) {
      throw new AppError('User not found', 404, 'NOT_FOUND');
    }

    const secret = generateBase32Secret();
    user.mfaSecret = secret;
    await user.save();

    const otpauthUrl = buildOtpAuthUrl(user.email, secret, 'EKATRA');
    res.json({
      success: true,
      data: {
        secret,
        otpauthUrl,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function enableMfa(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const code = String(req.body?.code || '').trim();
    const user = await User.findById(req.userId).select('+mfaSecret');
    if (!user || !user.mfaSecret) {
      throw new AppError('Please initiate MFA setup first.', 400, 'MFA_NOT_INITIALIZED');
    }
    if (!verifyTotpCode(user.mfaSecret, code)) {
      throw new AppError('Invalid 6-digit authenticator code.', 400, 'INVALID_MFA_CODE');
    }

    user.mfaEnabled = true;
    await user.save();

    await logAudit({
      userId: user._id.toString(),
      action: 'USER_MFA_ENABLED',
      resourceType: 'User',
      resourceId: user._id.toString(),
      ipAddress: req.ip,
    });

    res.json({ success: true, data: formatUserResponse(user) });
  } catch (err) {
    next(err);
  }
}

export async function disableMfa(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const password = String(req.body?.password || '');
    const user = await User.findById(req.userId).select('+passwordHash +mfaSecret');
    if (!user) {
      throw new AppError('User not found', 404, 'NOT_FOUND');
    }
    const ok = password ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!ok) {
      throw new AppError('Current password is required to disable MFA.', 401, 'INVALID_PASSWORD');
    }

    user.mfaEnabled = false;
    user.mfaSecret = undefined;
    await user.save();

    await logAudit({
      userId: user._id.toString(),
      action: 'USER_MFA_DISABLED',
      resourceType: 'User',
      resourceId: user._id.toString(),
      ipAddress: req.ip,
    });

    res.json({ success: true, data: formatUserResponse(user) });
  } catch (err) {
    next(err);
  }
}
