import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { User } from '../models/User.js';
import { UserChecklist } from '../models/UserChecklist.js';
import { UserDocument } from '../models/UserDocument.js';
import { Notification } from '../models/Notification.js';
import { DriveFolder } from '../models/DriveFolder.js';
import { RequirementMatch } from '../models/RequirementMatch.js';
import { UserRecommendation } from '../models/UserRecommendation.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { updateProfileSchema } from '../utils/validation.js';
import { syncRecommendationsForUser } from '../services/recommendationEngine.js';
import { deletePrivateFile } from '../services/storageService.js';
import { logAudit } from '../services/auditService.js';
import { AppError } from '../utils/errors.js';

export async function getMe(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = req.user!;
    res.json({
      success: true,
      data: {
        id: user._id.toString(),
        fullName: user.fullName,
        email: user.email,
        phone: user.phone || '',
        state: user.state,
        preferredLanguage: user.preferredLanguage,
        role: user.role,
        profile: user.profile,
        privacyConsentAt: user.privacyConsentAt,
        emailNotificationsEnabled: user.emailNotificationsEnabled,
        reminderDaysBeforeExpiry: user.reminderDaysBeforeExpiry,
        createdAt: user.createdAt,
      },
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

    if (data.fullName !== undefined) user.fullName = data.fullName;
    if (data.phone !== undefined) user.phone = data.phone || undefined;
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

    await user.save();
    await syncRecommendationsForUser(user);

    res.json({
      success: true,
      data: {
        id: user._id.toString(),
        fullName: user.fullName,
        email: user.email,
        phone: user.phone || '',
        state: user.state,
        preferredLanguage: user.preferredLanguage,
        role: user.role,
        profile: user.profile,
        privacyConsentAt: user.privacyConsentAt,
        emailNotificationsEnabled: user.emailNotificationsEnabled,
        reminderDaysBeforeExpiry: user.reminderDaysBeforeExpiry,
        createdAt: user.createdAt,
      },
    });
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

    const applicableChecklist = checklistItems.filter((c) => c.status !== 'not_applicable');
    const completedCount = applicableChecklist.filter((c) => c.status === 'completed').length;
    const pendingCount = applicableChecklist.filter(
      (c) => c.status === 'pending' || c.status === 'in_progress',
    ).length;
    const completionPercentage =
      applicableChecklist.length > 0
        ? Math.round((completedCount / applicableChecklist.length) * 100)
        : 0;

    const expiringDocs = vaultDocs.filter(
      (d) => d.expiryDate && new Date(d.expiryDate) >= now && new Date(d.expiryDate) <= soonDate,
    );
    const expiredDocs = vaultDocs.filter((d) => d.expiryDate && new Date(d.expiryDate) < now);

    res.json({
      success: true,
      data: {
        stats: {
          totalRequired: applicableChecklist.length,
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

/**
 * DPDP Act right to erasure: permanently delete user account, checklist, notifications,
 * recommendations, refresh tokens, and all privately stored files.
 */
export async function deleteMe(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.userId!;
    const userDocs = await UserDocument.find({ userId });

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
