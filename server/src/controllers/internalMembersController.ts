import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { UserDocument } from '../models/UserDocument.js';
import { DriveFolder } from '../models/DriveFolder.js';
import { RequirementMatch } from '../models/RequirementMatch.js';
import { UserChecklist } from '../models/UserChecklist.js';
import { Notification } from '../models/Notification.js';
import { UserRecommendation } from '../models/UserRecommendation.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { deletePrivateFile } from '../services/storageService.js';
import { logAudit } from '../services/auditService.js';
import { getMemberEventsSince } from '../services/memberEvents.js';
import { AppError, isValidObjectId } from '../utils/errors.js';

/**
 * Restricted internal service endpoint consumed ONLY by the separate EKATRA Administrator
 * service (admin-backend). Exposes strictly the allowlisted member projection and NEVER
 * exposes passwords, emails, tokens, Drive files, checklists, or notifications.
 */
export async function internalListMembers(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const provided = String(req.headers['x-internal-service-key'] || '');
    const expected = env.internalServiceSecret;

    const a = Buffer.from(provided, 'utf8');
    const b = Buffer.from(expected, 'utf8');
    if (a.length === 0 || a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      throw new AppError('Restricted internal service endpoint.', 403, 'INTERNAL_AUTH_REQUIRED');
    }

    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const statusFilter =
      req.query.status === 'active' || req.query.status === 'inactive'
        ? req.query.status
        : undefined;

    const query: Record<string, unknown> = { role: 'citizen' };
    if (statusFilter) {
      query.accountStatus = statusFilter;
    }
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const orClauses: Record<string, unknown>[] = [{ fullName: { $regex: escaped, $options: 'i' } }];
      if (/^[a-fA-F0-9]{24}$/.test(search)) {
        orClauses.push({ _id: search });
      }
      query.$or = orClauses;
    }

    const [members, totalRegistered, activeMembers] = await Promise.all([
      User.find(query)
        .select('_id fullName age ageConsentAt accountStatus createdAt')
        .sort({ createdAt: -1 })
        .lean(),
      User.countDocuments({ role: 'citizen' }),
      User.countDocuments({ role: 'citizen', accountStatus: 'active' }),
    ]);

    const allowlisted = members.map((m) => ({
      userId: m._id.toString(),
      name: m.fullName,
      age: typeof m.age === 'number' ? m.age : null,
      accountStatus: m.accountStatus || 'active',
      joinedDate: m.createdAt,
    }));

    res.setHeader('Cache-Control', 'no-store');
    res.json({
      success: true,
      data: {
        stats: {
          totalMembers: totalRegistered,
          activeMembers,
        },
        members: allowlisted,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function internalListMemberEvents(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const provided = String(req.headers['x-internal-service-key'] || '');
    const expected = env.internalServiceSecret;

    const a = Buffer.from(provided, 'utf8');
    const b = Buffer.from(expected, 'utf8');
    if (a.length === 0 || a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      throw new AppError('Restricted internal service endpoint.', 403, 'INTERNAL_AUTH_REQUIRED');
    }

    const sinceRaw = req.query.since;
    const sinceSeq = typeof sinceRaw === 'string' && sinceRaw !== '' ? Number(sinceRaw) : -1;
    const result = getMemberEventsSince(Number.isFinite(sinceSeq) ? sinceSeq : -1);

    res.setHeader('Cache-Control', 'no-store');
    res.json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function internalDeleteMember(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const provided = String(req.headers['x-internal-service-key'] || '');
    const expected = env.internalServiceSecret;
    const a = Buffer.from(provided, 'utf8');
    const b = Buffer.from(expected, 'utf8');
    if (a.length === 0 || a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      throw new AppError('Restricted internal service endpoint.', 403, 'INTERNAL_AUTH_REQUIRED');
    }

    const { id } = req.params;
    if (!isValidObjectId(id)) {
      throw new AppError('Invalid user ID.', 400, 'INVALID_ID');
    }

    const user = await User.findOne({ _id: id, role: 'citizen' }).select(
      '_id fullName avatarStorageKey',
    );
    if (!user) {
      throw new AppError('Member not found.', 404, 'NOT_FOUND');
    }

    if (user.avatarStorageKey) {
      await deletePrivateFile(user.avatarStorageKey).catch(() => {});
    }

    const docs = await UserDocument.find({ userId: id });
    for (const doc of docs) {
      await deletePrivateFile(doc.fileStorageKey).catch(() => {});
      for (const prev of doc.previousVersions) {
        await deletePrivateFile(prev.fileStorageKey).catch(() => {});
      }
    }

    await Promise.all([
      UserDocument.deleteMany({ userId: id }),
      DriveFolder.deleteMany({ userId: id }),
      RequirementMatch.deleteMany({ userId: id }),
      UserChecklist.deleteMany({ userId: id }),
      Notification.deleteMany({ userId: id }),
      UserRecommendation.deleteMany({ userId: id }),
      RefreshToken.deleteMany({ userId: id }),
      User.findByIdAndDelete(id),
    ]);

    await logAudit({
      action: 'ADMIN_REMOVED_USER',
      resourceType: 'User',
      resourceId: id,
      ipAddress: req.ip,
      metadata: { name: user.fullName },
    });

    res.json({
      success: true,
      data: { userId: id, name: user.fullName },
    });
  } catch (err) {
    next(err);
  }
}
