import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { AuthRequest } from '../middleware/auth.js';
import { UserDocument } from '../models/UserDocument.js';
import { DriveFolder } from '../models/DriveFolder.js';
import { Notification } from '../models/Notification.js';
import { getExtensionLabel } from '../middleware/upload.js';
import { verifyUploadedDocument } from '../services/documentVerifier.js';
import {
  storePrivateFile,
  deletePrivateFile,
  createSignedDownloadAccess,
  readPrivateFile,
  verifySignedLocalToken,
} from '../services/storageService.js';
import { logAudit } from '../services/auditService.js';
import { AppError, isValidObjectId } from '../utils/errors.js';
import { escapeRegex } from '../utils/validation.js';

const STORAGE_QUOTA_BYTES = 100 * 1024 * 1024; // 100 MB per citizen account

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-\s]/g, '').trim().slice(0, 120) || 'document';
}

const TWO_MONTHS_MS = 60 * 24 * 60 * 60 * 1000;

function parseRequiredExpiryDate(raw: string | undefined): Date {
  if (!raw || !raw.trim()) {
    throw new AppError('Expiry date is required for every document upload.', 400, 'EXPIRY_DATE_REQUIRED');
  }
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    throw new AppError('Please provide a valid expiry date.', 400, 'INVALID_EXPIRY_DATE');
  }
  return parsed;
}

async function syncExpiryReminder(params: {
  userId: string;
  title: string;
  documentId?: unknown;
  expiryDate: Date;
}): Promise<{ withinTwoMonths: boolean; expired: boolean; daysRemaining: number; message: string }> {
  const now = new Date();
  const diffMs = params.expiryDate.getTime() - now.getTime();
  const daysRemaining = Math.ceil(diffMs / 86400000);
  const expired = diffMs < 0;
  const withinTwoMonths = diffMs <= TWO_MONTHS_MS;
  const dateLabel = params.expiryDate.toISOString().slice(0, 10);

  const reminderTitle = expired
    ? `Expired document: ${params.title}`
    : withinTwoMonths
      ? `Expiring soon: ${params.title}`
      : `Renewal reminder: ${params.title}`;

  const message = expired
    ? `Your document "${params.title}" expired on ${dateLabel}. Please renew and upload an updated copy.`
    : withinTwoMonths
      ? `Your document "${params.title}" expires in ${Math.max(daysRemaining, 0)} day${daysRemaining === 1 ? '' : 's'} (${dateLabel}). Please renew it soon.`
      : `Your document "${params.title}" is set to expire on ${dateLabel}. Review renewal procedures early.`;

  const scheduledAt = withinTwoMonths
    ? now
    : new Date(params.expiryDate.getTime() - TWO_MONTHS_MS);

  await Notification.findOneAndUpdate(
    {
      userId: params.userId,
      notificationType: 'expiry_reminder',
      title: { $regex: new RegExp(`${params.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
    },
    {
      $set: {
        title: reminderTitle,
        message,
        scheduledAt,
        relatedDocumentId: params.documentId || undefined,
        channel: 'in_app',
      },
      $unset: { readAt: 1 },
    },
    { upsert: true, new: true },
  );

  return { withinTwoMonths, expired, daysRemaining, message };
}

function serializeVaultDoc(doc: InstanceType<typeof UserDocument>) {
  const isExpired = Boolean(doc.expiryDate && doc.expiryDate < new Date());
  return {
    _id: doc._id.toString(),
    documentId: doc.documentId,
    folderId: doc.folderId ? doc.folderId.toString() : null,
    title: doc.title,
    description: doc.description || '',
    category: doc.category,
    issuingAuthority: doc.issuingAuthority || '',
    originalFilename: doc.originalFilename,
    mimeType: doc.mimeType,
    fileExtension: doc.fileExtension || getExtensionLabel(doc.originalFilename, doc.mimeType),
    fileSize: doc.fileSize,
    issueDate: doc.issueDate,
    expiryDate: doc.expiryDate,
    verificationStatus: isExpired ? 'expired' : doc.verificationStatus,
    verificationReport: doc.verificationReport,
    versionNumber: doc.versionNumber,
    previousVersions: doc.previousVersions.map((v) => ({
      versionNumber: v.versionNumber,
      originalFilename: v.originalFilename,
      mimeType: v.mimeType,
      fileSize: v.fileSize,
      uploadedAt: v.uploadedAt,
      note: v.note,
    })),
    uploadedAt: doc.uploadedAt,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export async function listVaultDocuments(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.userId!;
    const { search, category, status, folderId, fileType } = req.query as Record<
      string,
      string | undefined
    >;
    const filter: Record<string, unknown> = { userId };

    if (category && category !== 'all') {
      filter.category = category;
    }
    if (status && status !== 'all') {
      filter.verificationStatus = status;
    }
    if (fileType && fileType !== 'all') {
      filter.fileExtension = fileType.toUpperCase();
    }
    if (folderId === 'root') {
      filter.folderId = null;
    } else if (folderId && folderId !== 'all' && isValidObjectId(folderId)) {
      filter.folderId = folderId;
    }
    if (search && search.trim()) {
      const safe = escapeRegex(search.trim());
      filter.$or = [
        { title: { $regex: safe, $options: 'i' } },
        { description: { $regex: safe, $options: 'i' } },
        { category: { $regex: safe, $options: 'i' } },
        { originalFilename: { $regex: safe, $options: 'i' } },
      ];
    }

    const [docs, allStats, folderCount] = await Promise.all([
      UserDocument.find(filter)
        .populate('documentId', 'name slug')
        .sort({ uploadedAt: -1 }),
      UserDocument.aggregate([
        { $match: { userId: req.user!._id } },
        {
          $group: {
            _id: null,
            usedBytes: { $sum: '$fileSize' },
            fileCount: { $sum: 1 },
          },
        },
      ]),
      DriveFolder.countDocuments({ userId }),
    ]);

    const usedBytes = allStats[0]?.usedBytes || 0;
    const fileCount = allStats[0]?.fileCount || 0;

    res.json({
      success: true,
      data: docs.map((d) => serializeVaultDoc(d)),
      storage: {
        usedBytes,
        quotaBytes: STORAGE_QUOTA_BYTES,
        fileCount,
        folderCount,
        usedPercentage: Math.min(100, Math.round((usedBytes / STORAGE_QUOTA_BYTES) * 100)),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function uploadVaultDocument(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.userId!;
    const file = req.file;
    if (!file) {
      throw new AppError('Please attach a supported document file.', 400, 'FILE_REQUIRED');
    }

    const verification = verifyUploadedDocument({
      buffer: file.buffer,
      originalFilename: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
    });

    if (!verification.approved) {
      await logAudit({
        userId,
        action: 'DRIVE_UPLOAD_REJECTED',
        resourceType: 'UserDocument',
        ipAddress: req.ip,
        metadata: {
          filename: file.originalname,
          mimeType: file.mimetype,
          reason: verification.failureReason,
        },
      });
      throw new AppError(
        verification.failureReason || 'Document failed integrity verification and was not approved.',
        400,
        'FILE_SIGNATURE_MISMATCH',
        verification,
      );
    }

    const {
      title,
      description,
      category,
      issuingAuthority,
      issueDate,
      expiryDate,
      documentId,
      folderId,
      existingVaultId,
      versionNote,
    } = req.body as Record<string, string | undefined>;

    const cleanTitle = (title || file.originalname.replace(/\.[^/.]+$/, '')).trim();
    if (!existingVaultId && cleanTitle.length < 1) {
      throw new AppError('Document title is required.', 400, 'VALIDATION_ERROR');
    }

    let validFolderId: string | null = null;
    if (folderId && isValidObjectId(folderId)) {
      const folder = await DriveFolder.findOne({ _id: folderId, userId });
      if (!folder) {
        throw new AppError('Target folder not found.', 404, 'FOLDER_NOT_FOUND');
      }
      validFolderId = folder._id.toString();
    }

    const stored = await storePrivateFile({
      userId,
      buffer: file.buffer,
      mimeType: file.mimetype,
      category: (category || 'Other Documents').trim(),
      area: 'my-drive',
    });

    const safeFilename = sanitizeFilename(file.originalname);
    const fileExtension = getExtensionLabel(safeFilename, file.mimetype);

    if (existingVaultId && isValidObjectId(existingVaultId)) {
      const existing = await UserDocument.findOne({ _id: existingVaultId, userId });
      if (!existing) {
        await deletePrivateFile(stored.storageKey);
        throw new AppError('Target document not found.', 404, 'NOT_FOUND');
      }

      existing.previousVersions.push({
        versionNumber: existing.versionNumber,
        fileStorageKey: existing.fileStorageKey,
        originalFilename: existing.originalFilename,
        mimeType: existing.mimeType,
        fileSize: existing.fileSize,
        uploadedAt: existing.uploadedAt,
        note: versionNote?.trim() || undefined,
      });

      existing.versionNumber += 1;
      existing.fileStorageKey = stored.storageKey;
      existing.originalFilename = safeFilename;
      existing.mimeType = file.mimetype;
      existing.fileExtension = fileExtension;
      existing.fileSize = file.size;
      existing.uploadedAt = new Date();
      if (expiryDate) existing.expiryDate = new Date(expiryDate);
      if (issueDate) existing.issueDate = new Date(issueDate);
      existing.verificationStatus = 'uploaded';
      existing.verificationReport = {
        status: verification.status,
        score: verification.score,
        checks: verification.checks,
        checkedAt: verification.checkedAt,
        disclaimer: verification.disclaimer,
      };
      await existing.save();

      await logAudit({
        userId,
        action: 'DRIVE_VERSION_UPLOADED',
        resourceType: 'UserDocument',
        resourceId: existing._id.toString(),
        ipAddress: req.ip,
        metadata: { versionNumber: existing.versionNumber, mimeType: file.mimetype, size: file.size },
      });

      res.status(201).json({ success: true, data: serializeVaultDoc(existing) });
      return;
    }

    const parsedExpiry = parseRequiredExpiryDate(expiryDate);
    const isAlreadyExpired = parsedExpiry < new Date();

    const doc = await UserDocument.create({
      userId,
      documentId: documentId && isValidObjectId(documentId) ? documentId : undefined,
      folderId: validFolderId,
      title: cleanTitle,
      description: description?.trim() || undefined,
      category: (category || 'Other Documents').trim(),
      issuingAuthority: issuingAuthority?.trim() || undefined,
      fileStorageKey: stored.storageKey,
      originalFilename: safeFilename,
      mimeType: file.mimetype,
      fileExtension,
      fileSize: file.size,
      issueDate: issueDate ? new Date(issueDate) : undefined,
      expiryDate: parsedExpiry,
      verificationStatus: isAlreadyExpired ? 'expired' : 'uploaded',
      verificationReport: {
        status: verification.status,
        score: verification.score,
        checks: verification.checks,
        checkedAt: verification.checkedAt,
        disclaimer: verification.disclaimer,
      },
      versionNumber: 1,
      uploadedAt: new Date(),
    });

    const expiryAlert = await syncExpiryReminder({
      userId,
      title: cleanTitle,
      documentId: doc.documentId,
      expiryDate: parsedExpiry,
    });

    await logAudit({
      userId,
      action: 'DRIVE_DOCUMENT_UPLOADED',
      resourceType: 'UserDocument',
      resourceId: doc._id.toString(),
      ipAddress: req.ip,
      metadata: { mimeType: file.mimetype, fileSize: file.size, driver: stored.driver },
    });

    res.status(201).json({ success: true, data: serializeVaultDoc(doc), expiryAlert });
  } catch (err) {
    next(err);
  }
}

export async function uploadMultipleVaultDocuments(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.userId!;
    const files = (req.files as Express.Multer.File[]) || [];
    if (files.length === 0) {
      throw new AppError('Please attach at least one supported file.', 400, 'FILE_REQUIRED');
    }

    const { category, folderId, description, expiryDate } = req.body as Record<string, string | undefined>;
    const parsedExpiry = parseRequiredExpiryDate(expiryDate);
    const isAlreadyExpired = parsedExpiry < new Date();
    let validFolderId: string | null = null;
    if (folderId && isValidObjectId(folderId)) {
      const folder = await DriveFolder.findOne({ _id: folderId, userId });
      if (!folder) {
        throw new AppError('Target folder not found.', 404, 'FOLDER_NOT_FOUND');
      }
      validFolderId = folder._id.toString();
    }

    const created = [];
    const rejected: Array<{ filename: string; reason: string }> = [];

    for (const file of files) {
      const verification = verifyUploadedDocument({
        buffer: file.buffer,
        originalFilename: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
      });

      if (!verification.approved) {
        rejected.push({
          filename: file.originalname,
          reason: verification.failureReason || 'Document failed integrity verification.',
        });
        continue;
      }

      const stored = await storePrivateFile({
        userId,
        buffer: file.buffer,
        mimeType: file.mimetype,
        category: (category || 'Other Documents').trim(),
        area: 'my-drive',
      });

      const safeFilename = sanitizeFilename(file.originalname);
      const doc = await UserDocument.create({
        userId,
        folderId: validFolderId,
        title: safeFilename.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim() || safeFilename,
        description: description?.trim() || undefined,
        category: (category || 'Other Documents').trim(),
        fileStorageKey: stored.storageKey,
        originalFilename: safeFilename,
        mimeType: file.mimetype,
        fileExtension: getExtensionLabel(safeFilename, file.mimetype),
        fileSize: file.size,
        expiryDate: parsedExpiry,
        verificationStatus: isAlreadyExpired ? 'expired' : 'uploaded',
        verificationReport: {
          status: verification.status,
          score: verification.score,
          checks: verification.checks,
          checkedAt: verification.checkedAt,
          disclaimer: verification.disclaimer,
        },
        versionNumber: 1,
        uploadedAt: new Date(),
      });
      await syncExpiryReminder({
        userId,
        title: doc.title,
        documentId: doc.documentId,
        expiryDate: parsedExpiry,
      });
      created.push(serializeVaultDoc(doc));
    }

    const diffMs = parsedExpiry.getTime() - Date.now();
    const expiryAlert = {
      withinTwoMonths: diffMs <= TWO_MONTHS_MS,
      expired: diffMs < 0,
      daysRemaining: Math.ceil(diffMs / 86400000),
    };

    await logAudit({
      userId,
      action: 'DRIVE_BATCH_UPLOADED',
      resourceType: 'UserDocument',
      ipAddress: req.ip,
      metadata: { uploadedCount: created.length, rejectedCount: rejected.length },
    });

    res.status(201).json({
      success: true,
      data: created,
      rejected,
      expiryAlert,
    });
  } catch (err) {
    next(err);
  }
}

const updateDocSchema = z.object({
  title: z.string().trim().min(1).max(140).optional(),
  description: z.string().trim().max(500).optional().or(z.literal('')),
  category: z.string().trim().min(1).max(80).optional(),
  issuingAuthority: z.string().trim().max(140).optional().or(z.literal('')),
  folderId: z.string().regex(/^[a-fA-F0-9]{24}$/).nullable().optional(),
  expiryDate: z.string().nullable().optional(),
  issueDate: z.string().nullable().optional(),
});

export async function updateVaultDocument(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      throw new AppError('Invalid document ID.', 400, 'INVALID_ID');
    }

    const data = updateDocSchema.parse(req.body);
    const doc = await UserDocument.findOne({ _id: id, userId });
    if (!doc) {
      throw new AppError('Document not found in your Drive.', 404, 'NOT_FOUND');
    }

    if (data.folderId !== undefined) {
      if (data.folderId) {
        const folder = await DriveFolder.findOne({ _id: data.folderId, userId });
        if (!folder) throw new AppError('Target folder not found.', 404, 'FOLDER_NOT_FOUND');
        doc.folderId = folder._id;
      } else {
        doc.folderId = null;
      }
    }
    if (data.title !== undefined) doc.title = data.title;
    if (data.description !== undefined) doc.description = data.description || undefined;
    if (data.category !== undefined) doc.category = data.category;
    if (data.issuingAuthority !== undefined) {
      doc.issuingAuthority = data.issuingAuthority || undefined;
    }
    if (data.issueDate !== undefined) {
      doc.issueDate = data.issueDate ? new Date(data.issueDate) : undefined;
    }
    if (data.expiryDate !== undefined) {
      if (!data.expiryDate) {
        throw new AppError('Expiry date is required and cannot be cleared.', 400, 'EXPIRY_DATE_REQUIRED');
      }
      doc.expiryDate = parseRequiredExpiryDate(data.expiryDate);
    }

    await doc.save();

    let expiryAlert = null;
    if (doc.expiryDate) {
      expiryAlert = await syncExpiryReminder({
        userId,
        title: doc.title,
        documentId: doc.documentId,
        expiryDate: doc.expiryDate,
      });
    }

    await logAudit({
      userId,
      action: 'DRIVE_DOCUMENT_UPDATED',
      resourceType: 'UserDocument',
      resourceId: doc._id.toString(),
      ipAddress: req.ip,
    });

    res.json({ success: true, data: serializeVaultDoc(doc), expiryAlert });
  } catch (err) {
    next(err);
  }
}

export async function getVaultDocumentById(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      throw new AppError('Invalid document ID.', 400, 'INVALID_ID');
    }

    const doc = await UserDocument.findOne({ _id: id, userId }).populate(
      'documentId',
      'name slug officialApplicationUrl',
    );
    if (!doc) {
      throw new AppError('Document not found in your Drive.', 404, 'NOT_FOUND');
    }

    res.json({ success: true, data: serializeVaultDoc(doc) });
  } catch (err) {
    next(err);
  }
}

export async function getVaultDownloadUrl(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    const disposition = req.query.mode === 'inline' ? 'inline' : 'attachment';

    if (!isValidObjectId(id)) {
      throw new AppError('Invalid document ID.', 400, 'INVALID_ID');
    }

    const doc = await UserDocument.findOne({ _id: id, userId });
    if (!doc) {
      throw new AppError('Document not found in your Drive.', 404, 'NOT_FOUND');
    }

    const signed = await createSignedDownloadAccess({
      documentRecordId: doc._id.toString(),
      userId,
      storageKey: doc.fileStorageKey,
      originalFilename: doc.originalFilename,
      disposition,
    });

    await logAudit({
      userId,
      action: disposition === 'inline' ? 'DRIVE_DOCUMENT_PREVIEWED' : 'DRIVE_DOCUMENT_DOWNLOADED',
      resourceType: 'UserDocument',
      resourceId: doc._id.toString(),
      ipAddress: req.ip,
    });

    res.json({ success: true, data: signed });
  } catch (err) {
    next(err);
  }
}

export async function streamPrivateVaultFile(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = req.params;
    const { exp, sig, disp = 'attachment' } = req.query as Record<string, string | undefined>;

    if (!isValidObjectId(id) || !exp || !sig) {
      throw new AppError('Invalid or missing signed download parameters.', 403, 'FORBIDDEN');
    }

    const doc = await UserDocument.findById(id);
    if (!doc) {
      throw new AppError('Document not found.', 404, 'NOT_FOUND');
    }

    if (disp !== 'inline' && disp !== 'attachment') {
      throw new AppError('Invalid download disposition.', 400, 'INVALID_DISPOSITION');
    }
    const safeDisp = disp;
    const valid = verifySignedLocalToken({
      documentRecordId: doc._id.toString(),
      userId: doc.userId.toString(),
      exp,
      sig,
      disposition: safeDisp,
    });

    if (!valid) {
      throw new AppError('Download link is invalid or has expired.', 403, 'SIGNATURE_EXPIRED');
    }

    const fileBuffer = await readPrivateFile(doc.fileStorageKey);
    res.setHeader('Content-Type', doc.mimeType);
    res.setHeader('Cache-Control', 'private, no-store, max-age=0');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader(
      'Content-Disposition',
      `${safeDisp}; filename="${sanitizeFilename(doc.originalFilename)}"`,
    );
    res.send(fileBuffer);
  } catch (err) {
    next(err);
  }
}

export async function deleteVaultDocument(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      throw new AppError('Invalid document ID.', 400, 'INVALID_ID');
    }

    const doc = await UserDocument.findOne({ _id: id, userId });
    if (!doc) {
      throw new AppError('Document not found in your Drive.', 404, 'NOT_FOUND');
    }

    await deletePrivateFile(doc.fileStorageKey);
    for (const prev of doc.previousVersions) {
      await deletePrivateFile(prev.fileStorageKey);
    }

    await doc.deleteOne();

    await logAudit({
      userId,
      action: 'DRIVE_DOCUMENT_DELETED',
      resourceType: 'UserDocument',
      resourceId: id,
      ipAddress: req.ip,
    });

    res.json({ success: true, message: 'File permanently deleted from My Drive.' });
  } catch (err) {
    next(err);
  }
}
