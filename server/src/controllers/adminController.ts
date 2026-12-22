import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { GovernmentDocument } from '../models/GovernmentDocument.js';
import { ApplicationGuide } from '../models/ApplicationGuide.js';
import { DocumentCategory } from '../models/DocumentCategory.js';
import { User } from '../models/User.js';
import { AuditLog } from '../models/AuditLog.js';
import { adminDocumentSchema, adminGuideSchema } from '../utils/validation.js';
import { logAudit } from '../services/auditService.js';
import { AppError, isValidObjectId } from '../utils/errors.js';

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

export async function getAdminOverview(
  _req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const [
      totalDocuments,
      publishedDocuments,
      totalGuides,
      publishedGuides,
      totalCategories,
      totalUsers,
      recentAuditLogs,
    ] = await Promise.all([
      GovernmentDocument.countDocuments(),
      GovernmentDocument.countDocuments({ publishedStatus: 'published' }),
      ApplicationGuide.countDocuments(),
      ApplicationGuide.countDocuments({ publishedStatus: 'published' }),
      DocumentCategory.countDocuments(),
      User.countDocuments(),
      AuditLog.find().sort({ createdAt: -1 }).limit(12).lean(),
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          totalDocuments,
          publishedDocuments,
          totalGuides,
          publishedGuides,
          totalCategories,
          totalUsers,
        },
        recentAuditLogs,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function adminListDocuments(
  _req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const docs = await GovernmentDocument.find()
      .populate('categoryId', 'name slug')
      .sort({ updatedAt: -1 })
      .lean();
    res.json({ success: true, data: docs });
  } catch (err) {
    next(err);
  }
}

export async function adminCreateDocument(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = adminDocumentSchema.parse(req.body);
    const slug = data.slug || slugify(data.name);

    const doc = await GovernmentDocument.create({
      ...data,
      slug,
      officialApplicationUrl: data.officialApplicationUrl || undefined,
      officialInformationUrl: data.officialInformationUrl || undefined,
      lastVerifiedAt: data.lastVerifiedAt ? new Date(data.lastVerifiedAt) : undefined,
      updatedBy: req.user!._id,
    });

    await logAudit({
      userId: req.userId,
      action: 'ADMIN_DOCUMENT_CREATED',
      resourceType: 'GovernmentDocument',
      resourceId: doc._id.toString(),
      ipAddress: req.ip,
      metadata: { name: doc.name },
    });

    res.status(201).json({ success: true, data: doc });
  } catch (err) {
    next(err);
  }
}

export async function adminUpdateDocument(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      throw new AppError('Invalid document ID.', 400, 'INVALID_ID');
    }

    const data = adminDocumentSchema.partial().parse(req.body);
    const update: Record<string, unknown> = { ...data, updatedBy: req.user!._id };
    if (data.lastVerifiedAt !== undefined) {
      update.lastVerifiedAt = data.lastVerifiedAt ? new Date(data.lastVerifiedAt) : undefined;
    }

    const updated = await GovernmentDocument.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      throw new AppError('Document not found.', 404, 'NOT_FOUND');
    }

    await logAudit({
      userId: req.userId,
      action: 'ADMIN_DOCUMENT_UPDATED',
      resourceType: 'GovernmentDocument',
      resourceId: updated._id.toString(),
      ipAddress: req.ip,
      metadata: { name: updated.name, verificationStatus: updated.verificationStatus },
    });

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function adminListGuides(
  _req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const guides = await ApplicationGuide.find()
      .populate('documentId', 'name slug')
      .sort({ updatedAt: -1 })
      .lean();
    res.json({ success: true, data: guides });
  } catch (err) {
    next(err);
  }
}

export async function adminCreateGuide(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = adminGuideSchema.parse(req.body);
    const doc = await GovernmentDocument.findById(data.documentId);
    if (!doc) {
      throw new AppError('Referenced document not found.', 404, 'DOCUMENT_NOT_FOUND');
    }

    const guide = await ApplicationGuide.create({
      documentId: data.documentId,
      title: data.title,
      introduction: data.introduction,
      steps: data.steps,
      offlineSteps: data.offlineSteps || [],
      verificationDetails: data.verificationDetails,
      trackingDetails: data.trackingDetails,
      renewalDetails: data.renewalDetails,
      officialLinks: data.officialLinks || [],
      verificationNote: data.verificationNote,
      publishedStatus: data.publishedStatus,
      lastVerifiedAt: data.lastVerifiedAt ? new Date(data.lastVerifiedAt) : new Date(),
      version: 1,
      changeHistory: [
        {
          summary: data.changeSummary || 'Initial guide created',
          updatedBy: req.user!._id,
          updatedAt: new Date(),
        },
      ],
      createdBy: req.user!._id,
    });

    await logAudit({
      userId: req.userId,
      action: 'ADMIN_GUIDE_CREATED',
      resourceType: 'ApplicationGuide',
      resourceId: guide._id.toString(),
      ipAddress: req.ip,
      metadata: { title: guide.title },
    });

    res.status(201).json({ success: true, data: guide });
  } catch (err) {
    next(err);
  }
}

export async function adminUpdateGuide(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      throw new AppError('Invalid guide ID.', 400, 'INVALID_ID');
    }

    const data = adminGuideSchema.partial().parse(req.body);
    const guide = await ApplicationGuide.findById(id);
    if (!guide) {
      throw new AppError('Application guide not found.', 404, 'NOT_FOUND');
    }

    if (data.title !== undefined) guide.title = data.title;
    if (data.introduction !== undefined) guide.introduction = data.introduction;
    if (data.steps !== undefined) guide.steps = data.steps;
    if (data.offlineSteps !== undefined) guide.offlineSteps = data.offlineSteps;
    if (data.verificationDetails !== undefined) guide.verificationDetails = data.verificationDetails;
    if (data.trackingDetails !== undefined) guide.trackingDetails = data.trackingDetails;
    if (data.renewalDetails !== undefined) guide.renewalDetails = data.renewalDetails;
    if (data.officialLinks !== undefined) guide.officialLinks = data.officialLinks;
    if (data.verificationNote !== undefined) guide.verificationNote = data.verificationNote;
    if (data.publishedStatus !== undefined) guide.publishedStatus = data.publishedStatus;
    if (data.lastVerifiedAt !== undefined) {
      guide.lastVerifiedAt = data.lastVerifiedAt ? new Date(data.lastVerifiedAt) : undefined;
    }

    guide.version += 1;
    guide.changeHistory.push({
      summary: data.changeSummary || `Updated guide (v${guide.version})`,
      updatedBy: req.user!._id,
      updatedAt: new Date(),
    });

    await guide.save();

    await logAudit({
      userId: req.userId,
      action: 'ADMIN_GUIDE_UPDATED',
      resourceType: 'ApplicationGuide',
      resourceId: guide._id.toString(),
      ipAddress: req.ip,
      metadata: { version: guide.version, publishedStatus: guide.publishedStatus },
    });

    res.json({ success: true, data: guide });
  } catch (err) {
    next(err);
  }
}
