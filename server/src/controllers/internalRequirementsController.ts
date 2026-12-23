import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import {
  GovernmentDocument,
  IRequiredDocumentItem,
} from '../models/GovernmentDocument.js';
import {
  IRequirementModifiedEntry,
  RequirementChangeHistory,
} from '../models/RequirementChangeHistory.js';
import { RequirementMatch } from '../models/RequirementMatch.js';
import { UserChecklist } from '../models/UserChecklist.js';
import { Notification } from '../models/Notification.js';
import { buildRequirementsForDoc } from './requirementsController.js';
import { AppError, isValidObjectId } from '../utils/errors.js';

function verifyInternalKey(req: Request): void {
  const provided = String(req.headers['x-internal-service-key'] || '');
  const expected = env.internalServiceSecret;
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length === 0 || a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    throw new AppError('Restricted internal service endpoint.', 403, 'INTERNAL_AUTH_REQUIRED');
  }
}

const requirementItemInputSchema = z.object({
  key: z.string().trim().min(1).max(80).optional(),
  label: z.string().trim().min(2).max(200),
  description: z.string().trim().max(500).optional().default(''),
  mandatory: z.boolean().default(true),
  acceptedAlternatives: z.array(z.string().trim().min(1).max(120)).max(15).optional().default([]),
  acceptedFormats: z.array(z.string().trim().min(1).max(20)).max(10).optional().default(['PDF', 'JPG', 'PNG']),
  categoryHint: z.string().trim().max(80).optional(),
});

const updateRequirementsSchema = z.object({
  items: z.array(requirementItemInputSchema).min(1, 'At least one required document is needed'),
  requirementsSourceLabel: z.string().trim().max(200).optional(),
  requirementsSourceUrl: z.string().trim().url('Enter a valid official source URL').optional().or(z.literal('')),
  lastVerifiedAt: z.string().optional().nullable(),
  verificationStatus: z
    .enum(['verified_source', 'partially_verified', 'requires_verification'])
    .optional(),
  adminId: z.string().optional(),
  adminUsername: z.string().trim().min(1).default('ekatra_admin'),
  confirmed: z.boolean().optional(),
});

function normalizeItems(
  rawItems: z.infer<typeof requirementItemInputSchema>[],
): IRequiredDocumentItem[] {
  return rawItems.map((item, idx) => ({
    key:
      item.key && item.key.trim()
        ? item.key.trim()
        : `req_${idx}_${item.label.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 24)}`,
    label: item.label.trim(),
    description: item.description?.trim() || '',
    mandatory: Boolean(item.mandatory),
    acceptedAlternatives: (item.acceptedAlternatives || []).map((a) => a.trim()).filter(Boolean),
    acceptedFormats:
      item.acceptedFormats && item.acceptedFormats.length > 0
        ? item.acceptedFormats
        : ['PDF', 'JPG', 'PNG'],
    categoryHint: item.categoryHint?.trim() || 'Government Certificates',
  }));
}

function computeRequirementDiff(
  prevItems: IRequiredDocumentItem[],
  nextItems: IRequiredDocumentItem[],
) {
  const prevByKey = new Map(prevItems.map((i) => [i.key, i]));
  const nextByKey = new Map(nextItems.map((i) => [i.key, i]));

  const addedItems: string[] = [];
  const removedItems: string[] = [];
  const modifiedItems: IRequirementModifiedEntry[] = [];

  for (const next of nextItems) {
    const prev = prevByKey.get(next.key);
    if (!prev) {
      addedItems.push(`${next.label} (${next.mandatory ? 'Mandatory' : 'Optional'})`);
      continue;
    }

    const changes: string[] = [];
    if (prev.label !== next.label) {
      changes.push(`Name: "${prev.label}" → "${next.label}"`);
    }
    if (prev.mandatory !== next.mandatory) {
      changes.push(
        `Status: ${prev.mandatory ? 'Mandatory' : 'Optional'} → ${
          next.mandatory ? 'Mandatory' : 'Optional'
        }`,
      );
    }
    if ((prev.description || '') !== (next.description || '')) {
      changes.push('Description updated');
    }
    const prevAlt = (prev.acceptedAlternatives || []).join(', ');
    const nextAlt = (next.acceptedAlternatives || []).join(', ');
    if (prevAlt !== nextAlt) {
      changes.push(`Alternatives: "${prevAlt || 'None'}" → "${nextAlt || 'None'}"`);
    }
    if (changes.length > 0) {
      modifiedItems.push({ key: next.key, label: next.label, changes });
    }
  }

  for (const prev of prevItems) {
    if (!nextByKey.has(prev.key)) {
      removedItems.push(`${prev.label} (${prev.mandatory ? 'Mandatory' : 'Optional'})`);
    }
  }

  return { addedItems, removedItems, modifiedItems };
}

function getCurrentStructuredItems(doc: {
  slug: string;
  requiredDocuments: string[];
  requiredDocumentItems?: IRequiredDocumentItem[];
}): IRequiredDocumentItem[] {
  if (doc.requiredDocumentItems && doc.requiredDocumentItems.length > 0) {
    return doc.requiredDocumentItems;
  }
  return buildRequirementsForDoc(doc).map((r) => ({
    key: r.key,
    label: r.label,
    description: r.description || '',
    mandatory: r.mandatory,
    acceptedAlternatives: r.acceptedAlternatives || [],
    acceptedFormats: r.acceptedFormats,
    categoryHint: r.categoryHint,
  }));
}

export async function internalListRequiredDocuments(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    verifyInternalKey(req);
    const docs = await GovernmentDocument.find({ publishedStatus: 'published' })
      .select(
        '_id slug name issuingAuthority officialApplicationUrl requirementsSourceLabel requirementsSourceUrl verificationStatus lastVerifiedAt requirementsUpdatedAt requiredDocuments requiredDocumentItems',
      )
      .sort({ ageSortOrder: 1, name: 1 })
      .lean();

    res.json({
      success: true,
      data: docs.map((d) => ({
        _id: d._id.toString(),
        slug: d.slug,
        name: d.name,
        issuingAuthority: d.issuingAuthority,
        officialApplicationUrl: d.officialApplicationUrl || '',
        requirementsSourceLabel: d.requirementsSourceLabel || d.issuingAuthority,
        requirementsSourceUrl: d.requirementsSourceUrl || d.officialApplicationUrl || '',
        verificationStatus: d.verificationStatus,
        lastVerifiedAt: d.lastVerifiedAt || null,
        requirementsUpdatedAt: d.requirementsUpdatedAt || null,
        items: getCurrentStructuredItems(d),
      })),
    });
  } catch (err) {
    next(err);
  }
}

export async function internalPreviewRequiredDocuments(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    verifyInternalKey(req);
    const { id } = req.params;
    const query = isValidObjectId(id) ? { _id: id } : { slug: id.toLowerCase() };
    const doc = await GovernmentDocument.findOne(query).lean();
    if (!doc) {
      throw new AppError('Government document not found.', 404, 'NOT_FOUND');
    }

    const parsed = updateRequirementsSchema.parse(req.body);
    const previousItems = getCurrentStructuredItems(doc);
    const nextItems = normalizeItems(parsed.items);
    const diff = computeRequirementDiff(previousItems, nextItems);

    res.json({
      success: true,
      data: {
        documentId: doc._id.toString(),
        documentName: doc.name,
        previousItems,
        newItems: nextItems,
        ...diff,
        hasChanges:
          diff.addedItems.length > 0 ||
          diff.removedItems.length > 0 ||
          diff.modifiedItems.length > 0,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function internalUpdateRequiredDocuments(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    verifyInternalKey(req);
    const { id } = req.params;
    const query = isValidObjectId(id) ? { _id: id } : { slug: id.toLowerCase() };
    const doc = await GovernmentDocument.findOne(query);
    if (!doc) {
      throw new AppError('Government document not found.', 404, 'NOT_FOUND');
    }

    const parsed = updateRequirementsSchema.parse(req.body);
    if (!parsed.confirmed) {
      throw new AppError(
        'Administrator confirmation is required before publishing supporting-document changes.',
        400,
        'CONFIRMATION_REQUIRED',
      );
    }

    const previousItems = getCurrentStructuredItems(doc);
    const nextItems = normalizeItems(parsed.items);
    const diff = computeRequirementDiff(previousItems, nextItems);

    // Update ONLY required-document fields — never alter applicationSteps, eligibility, or fees!
    doc.requiredDocumentItems = nextItems;
    doc.requiredDocuments = nextItems.map((i) => i.label);
    doc.requirementsUpdatedAt = new Date();
    if (parsed.requirementsSourceLabel !== undefined) {
      doc.requirementsSourceLabel = parsed.requirementsSourceLabel || doc.issuingAuthority;
    }
    if (parsed.requirementsSourceUrl !== undefined) {
      doc.requirementsSourceUrl = parsed.requirementsSourceUrl || undefined;
    }
    if (parsed.verificationStatus) {
      doc.verificationStatus = parsed.verificationStatus;
    }
    if (parsed.lastVerifiedAt !== undefined) {
      doc.lastVerifiedAt = parsed.lastVerifiedAt ? new Date(parsed.lastVerifiedAt) : undefined;
    }
    await doc.save();

    // Remove obsolete requirement mappings cleanly WITHOUT deleting any My Drive files
    const validKeys = new Set(nextItems.map((i) => i.key));
    const removedKeys = previousItems.filter((p) => !validKeys.has(p.key)).map((p) => p.key);
    if (removedKeys.length > 0) {
      await RequirementMatch.updateMany(
        { documentId: doc._id },
        { $pull: { mappings: { requirementKey: { $in: removedKeys } } } },
      );
    }

    // Record change history
    const history = await RequirementChangeHistory.create({
      documentId: doc._id,
      documentSlug: doc.slug,
      documentName: doc.name,
      previousItems,
      newItems: nextItems,
      addedItems: diff.addedItems,
      removedItems: diff.removedItems,
      modifiedItems: diff.modifiedItems,
      adminId: parsed.adminId,
      adminUsername: parsed.adminUsername,
      officialSourceLabel: doc.requirementsSourceLabel || doc.issuingAuthority,
      officialSourceUrl: doc.requirementsSourceUrl || doc.officialApplicationUrl,
      verifiedAt: doc.lastVerifiedAt,
      changedAt: doc.requirementsUpdatedAt,
    });

    // Notify users who saved this document in their checklist when requirements changed
    const hasChanges =
      diff.addedItems.length > 0 ||
      diff.removedItems.length > 0 ||
      diff.modifiedItems.length > 0;
    let notifiedUsersCount = 0;

    if (hasChanges) {
      const savedChecklists = await UserChecklist.find({
        documentId: doc._id,
        status: { $ne: 'not_applicable' },
      })
        .select('userId')
        .lean();

      const uniqueUserIds = Array.from(new Set(savedChecklists.map((c) => c.userId.toString())));
      if (uniqueUserIds.length > 0) {
        await Notification.insertMany(
          uniqueUserIds.map((uid) => ({
            userId: uid,
            title: 'Required Documents Updated',
            message: `The supporting-document requirements for ${doc.name} applications have changed. Please review the latest list before applying.`,
            notificationType: 'checklist_reminder',
            relatedDocumentId: doc._id,
            scheduledAt: new Date(),
          })),
        );
        notifiedUsersCount = uniqueUserIds.length;
      }
    }

    res.json({
      success: true,
      data: {
        document: {
          _id: doc._id.toString(),
          slug: doc.slug,
          name: doc.name,
          requirementsSourceLabel: doc.requirementsSourceLabel || doc.issuingAuthority,
          requirementsSourceUrl: doc.requirementsSourceUrl || doc.officialApplicationUrl || '',
          verificationStatus: doc.verificationStatus,
          lastVerifiedAt: doc.lastVerifiedAt || null,
          requirementsUpdatedAt: doc.requirementsUpdatedAt,
          items: nextItems,
        },
        diff,
        historyId: history._id.toString(),
        notifiedUsersCount,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function internalGetRequiredDocumentHistory(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    verifyInternalKey(req);
    const { id } = req.params;
    const query = isValidObjectId(id) ? { documentId: id } : { documentSlug: id.toLowerCase() };
    const entries = await RequirementChangeHistory.find(query).sort({ changedAt: -1 }).limit(30).lean();

    res.json({
      success: true,
      data: entries,
    });
  } catch (err) {
    next(err);
  }
}
