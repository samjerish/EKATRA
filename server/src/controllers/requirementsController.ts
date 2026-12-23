import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { GovernmentDocument, IRequiredDocumentItem } from '../models/GovernmentDocument.js';
import { UserDocument } from '../models/UserDocument.js';
import { RequirementMatch } from '../models/RequirementMatch.js';
import { AppError, isValidObjectId } from '../utils/errors.js';
import { z } from 'zod';

export interface StructuredRequirement {
  key: string;
  label: string;
  description?: string;
  mandatory: boolean;
  acceptedAlternatives: string[];
  acceptedFormats: string[];
  categoryHint: string;
  keywords: string[];
  notes?: string;
}

const KEYWORD_DEFAULTS: Array<{
  match: RegExp;
  formats: string[];
  categoryHint: string;
  keywords: string[];
}> = [
  { match: /aadhaar/i, formats: ['PDF', 'JPG', 'PNG'], categoryHint: 'Identity Documents', keywords: ['aadhaar', 'uidai', 'eaadhaar'] },
  { match: /pan/i, formats: ['PDF', 'JPG', 'PNG'], categoryHint: 'Financial Documents', keywords: ['pan', 'epan'] },
  { match: /passport/i, formats: ['PDF', 'JPG', 'PNG'], categoryHint: 'Identity Documents', keywords: ['passport'] },
  { match: /voter|epic/i, formats: ['PDF', 'JPG', 'PNG'], categoryHint: 'Identity Documents', keywords: ['voter', 'epic'] },
  { match: /birth/i, formats: ['PDF', 'JPG', 'PNG'], categoryHint: 'Government Certificates', keywords: ['birth', 'crs'] },
  { match: /marriage/i, formats: ['PDF', 'JPG', 'PNG'], categoryHint: 'Government Certificates', keywords: ['marriage'] },
  { match: /10th|class x|secondary/i, formats: ['PDF', 'JPG', 'PNG'], categoryHint: 'Educational Documents', keywords: ['10th', 'sslc', 'matric', 'marksheet', 'cbse'] },
  { match: /12th|class xii|higher secondary/i, formats: ['PDF', 'JPG', 'PNG'], categoryHint: 'Educational Documents', keywords: ['12th', 'hsc', 'intermediate', 'marksheet'] },
  { match: /degree|semester|provisional/i, formats: ['PDF', 'JPG', 'PNG'], categoryHint: 'Educational Documents', keywords: ['degree', 'convocation', 'provisional', 'marksheet'] },
  { match: /income|salary|itr/i, formats: ['PDF', 'JPG', 'PNG', 'XLSX'], categoryHint: 'Financial Documents', keywords: ['income', 'salary', 'itr', 'tax', 'form 16'] },
  { match: /photo|photograph/i, formats: ['JPG', 'JPEG', 'PNG'], categoryHint: 'Personal Records', keywords: ['photo', 'passport photo', 'portrait'] },
  { match: /signature/i, formats: ['JPG', 'JPEG', 'PNG'], categoryHint: 'Personal Records', keywords: ['sign', 'signature'] },
  { match: /address|residence|utility|rent|ration/i, formats: ['PDF', 'JPG', 'PNG'], categoryHint: 'Personal Records', keywords: ['address', 'electricity', 'bill', 'rent', 'ration', 'domicile'] },
  { match: /bank|cheque|passbook|statement/i, formats: ['PDF', 'JPG', 'PNG'], categoryHint: 'Financial Documents', keywords: ['bank', 'cheque', 'passbook', 'statement'] },
  { match: /learner|ll\b|driving|licence|license/i, formats: ['PDF', 'JPG', 'PNG'], categoryHint: 'Identity Documents', keywords: ['learner', 'driving', 'licence', 'license', 'dl'] },
  { match: /caste|community|school leaving|transfer/i, formats: ['PDF', 'JPG', 'PNG'], categoryHint: 'Government Certificates', keywords: ['caste', 'community', 'transfer', 'leaving', 'tc'] },
  { match: /gst|udyam|incorporation|noc/i, formats: ['PDF', 'DOCX', 'JPG', 'PNG'], categoryHint: 'Financial Documents', keywords: ['gst', 'udyam', 'noc', 'business', 'incorporation'] },
];

export function buildRequirementsForDoc(doc: {
  slug: string;
  requiredDocuments: string[];
  requiredDocumentItems?: IRequiredDocumentItem[];
}): StructuredRequirement[] {
  if (doc.requiredDocumentItems && doc.requiredDocumentItems.length > 0) {
    return doc.requiredDocumentItems.map((item) => {
      const meta = KEYWORD_DEFAULTS.find((k) => k.match.test(item.label));
      const altKeywords = (item.acceptedAlternatives || []).flatMap((a) =>
        a
          .toLowerCase()
          .split(/\W+/)
          .filter((w) => w.length > 3),
      );
      return {
        key: item.key,
        label: item.label,
        description: item.description || '',
        mandatory: item.mandatory,
        acceptedAlternatives: item.acceptedAlternatives || [],
        acceptedFormats:
          item.acceptedFormats && item.acceptedFormats.length > 0
            ? item.acceptedFormats
            : meta?.formats || ['PDF', 'JPG', 'PNG'],
        categoryHint: item.categoryHint || meta?.categoryHint || 'Government Certificates',
        keywords: Array.from(
          new Set([
            ...(meta?.keywords ||
              item.label
                .toLowerCase()
                .split(/\W+/)
                .filter((w) => w.length > 3)
                .slice(0, 4)),
            ...altKeywords,
          ]),
        ),
      };
    });
  }

  const list: StructuredRequirement[] = doc.requiredDocuments.map((text, idx) => {
    const isOptional = /if applicable|optional|where required|if available|non-ecr|delayed/i.test(text);
    const meta = KEYWORD_DEFAULTS.find((k) => k.match.test(text));
    return {
      key: `req_${idx}`,
      label: text,
      description: '',
      mandatory: !isOptional,
      acceptedAlternatives: [],
      acceptedFormats: meta?.formats || ['PDF', 'JPG', 'PNG'],
      categoryHint: meta?.categoryHint || 'Government Certificates',
      keywords: meta?.keywords || text.toLowerCase().split(/\W+/).filter((w) => w.length > 3).slice(0, 4),
    };
  });

  // Add helpful optional items for key documents where none existed
  if (doc.slug === 'passport' && !list.some((r) => !r.mandatory)) {
    list.push({
      key: 'req_opt_pan',
      label: 'PAN Card or Voter ID (optional secondary identity proof)',
      description: '',
      mandatory: false,
      acceptedAlternatives: ['PAN Card', 'Voter ID'],
      acceptedFormats: ['PDF', 'JPG', 'PNG'],
      categoryHint: 'Identity Documents',
      keywords: ['pan', 'voter'],
    });
  }
  return list;
}

export async function getRequirementsCheck(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const idOrSlug = req.params.id;
    const query = isValidObjectId(idOrSlug)
      ? { _id: idOrSlug }
      : { slug: idOrSlug.toLowerCase() };

    const doc = await GovernmentDocument.findOne(query)
      .populate('categoryId', 'name slug')
      .lean();
    if (!doc) {
      throw new AppError('Government document not found.', 404, 'DOCUMENT_NOT_FOUND');
    }

    const requirements = buildRequirementsForDoc(doc);
    const [driveFiles, savedMatch] = await Promise.all([
      UserDocument.find({ userId: req.userId })
        .select('_id title originalFilename category mimeType fileExtension fileSize expiryDate verificationStatus uploadedAt')
        .sort({ uploadedAt: -1 })
        .lean(),
      RequirementMatch.findOne({ userId: req.userId, documentId: doc._id }).lean(),
    ]);

    const manualMap = new Map<string, { userDocumentId?: string | null; manualStatus?: string | null }>();
    for (const m of savedMatch?.mappings || []) {
      manualMap.set(m.requirementKey, {
        userDocumentId: m.userDocumentId ? m.userDocumentId.toString() : null,
        manualStatus: m.manualStatus || null,
      });
    }

    const now = new Date();
    const soonThreshold = new Date(now.getTime() + 45 * 86400000);

    const results = requirements.map((reqItem) => {
      const manual = manualMap.get(reqItem.key);
      let matchedFile = manual?.userDocumentId
        ? driveFiles.find((f) => f._id.toString() === manual.userDocumentId) || null
        : null;

      let matchSource: 'selected' | 'suggested' | 'none' = matchedFile ? 'selected' : 'none';

      // If user hasn't explicitly linked one, check for a sensible filename/title match
      if (!matchedFile) {
        const auto = driveFiles.find((f) => {
          const hay = `${f.title} ${f.originalFilename}`.toLowerCase();
          return reqItem.keywords.some((kw) => hay.includes(kw));
        });
        if (auto) {
          matchedFile = auto;
          matchSource = 'suggested';
        }
      }

      let status: 'available' | 'missing' | 'needs_updating' | 'optional' = reqItem.mandatory
        ? 'missing'
        : 'optional';

      if (manual?.manualStatus === 'needs_updating') {
        status = 'needs_updating';
      } else if (matchedFile) {
        const isExpired = matchedFile.expiryDate && new Date(matchedFile.expiryDate) < now;
        const expiringSoon =
          matchedFile.expiryDate && new Date(matchedFile.expiryDate) <= soonThreshold;
        status = isExpired || expiringSoon ? 'needs_updating' : 'available';
      }

      return {
        ...reqItem,
        status,
        matchSource,
        matchedFile: matchedFile
          ? {
              ...matchedFile,
              _id: matchedFile._id.toString(),
              verificationNote: 'Self-uploaded — not government-verified',
            }
          : null,
      };
    });

    const mandatoryTotal = results.filter((r) => r.mandatory).length;
    const mandatoryAvailable = results.filter((r) => r.mandatory && r.status === 'available').length;
    const needsUpdatingCount = results.filter((r) => r.status === 'needs_updating').length;
    const missingCount = results.filter((r) => r.status === 'missing').length;

    res.json({
      success: true,
      data: {
        document: {
          _id: doc._id,
          name: doc.name,
          slug: doc.slug,
          description: doc.description,
          eligibility: doc.eligibility,
          fees: doc.fees,
          issuingAuthority: doc.issuingAuthority,
          officialApplicationUrl: doc.officialApplicationUrl,
          officialInformationUrl: doc.officialInformationUrl,
          requirementsSourceLabel: doc.requirementsSourceLabel || doc.issuingAuthority,
          requirementsSourceUrl: doc.requirementsSourceUrl || doc.officialApplicationUrl,
          processingTime: doc.processingTime,
          verificationStatus: doc.verificationStatus,
          lastVerifiedAt: doc.lastVerifiedAt || null,
          requirementsUpdatedAt: doc.requirementsUpdatedAt || null,
        },
        summary: {
          mandatoryTotal,
          mandatoryAvailable,
          needsUpdatingCount,
          missingCount,
          readinessPercentage:
            mandatoryTotal > 0 ? Math.round((mandatoryAvailable / mandatoryTotal) * 100) : 0,
        },
        requirements: results,
        driveFiles: driveFiles.map((f) => ({
          _id: f._id.toString(),
          title: f.title,
          originalFilename: f.originalFilename,
          category: f.category,
          fileExtension: f.fileExtension,
          fileSize: f.fileSize,
          expiryDate: f.expiryDate,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
}

const matchUpdateSchema = z.object({
  requirementKey: z.string().min(1).max(60),
  userDocumentId: z.string().regex(/^[a-fA-F0-9]{24}$/).nullable().optional(),
  manualStatus: z.enum(['needs_updating']).nullable().optional(),
});

export async function saveRequirementMatch(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const idOrSlug = req.params.id;
    const query = isValidObjectId(idOrSlug)
      ? { _id: idOrSlug }
      : { slug: idOrSlug.toLowerCase() };

    const doc = await GovernmentDocument.findOne(query).select('_id');
    if (!doc) {
      throw new AppError('Government document not found.', 404, 'DOCUMENT_NOT_FOUND');
    }

    const data = matchUpdateSchema.parse(req.body);

    if (data.userDocumentId) {
      const owned = await UserDocument.findOne({ _id: data.userDocumentId, userId: req.userId });
      if (!owned) {
        throw new AppError('Selected file not found in your Drive.', 404, 'NOT_FOUND');
      }
    }

    let record = await RequirementMatch.findOne({ userId: req.userId, documentId: doc._id });
    if (!record) {
      record = new RequirementMatch({ userId: req.userId, documentId: doc._id, mappings: [] });
    }

    const idx = record.mappings.findIndex((m) => m.requirementKey === data.requirementKey);
    const entry = {
      requirementKey: data.requirementKey,
      userDocumentId: data.userDocumentId ? (data.userDocumentId as unknown as typeof record.mappings[0]['userDocumentId']) : null,
      manualStatus: data.manualStatus || null,
    };

    if (idx >= 0) {
      record.mappings[idx] = entry;
    } else {
      record.mappings.push(entry);
    }
    await record.save();

    res.json({ success: true, message: 'Requirement mapping saved.' });
  } catch (err) {
    next(err);
  }
}
