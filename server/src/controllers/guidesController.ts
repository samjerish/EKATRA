import { Request, Response, NextFunction } from 'express';
import { ApplicationGuide } from '../models/ApplicationGuide.js';
import { GovernmentDocument } from '../models/GovernmentDocument.js';
import { AppError, isValidObjectId } from '../utils/errors.js';

export async function listGuides(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const guides = await ApplicationGuide.find({ publishedStatus: 'published' })
      .populate({
        path: 'documentId',
        select: 'name slug shortName categoryId fees onlineAvailable officialApplicationUrl verificationStatus lastVerifiedAt ageGroup ageLabel ageSortOrder',
        populate: { path: 'categoryId', select: 'name slug icon' },
      })
      .sort({ updatedAt: -1 })
      .lean();

    res.json({ success: true, data: guides });
  } catch (err) {
    next(err);
  }
}

export async function getGuideByDocumentId(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const key = req.params.documentId;
    let docId = key;

    if (!isValidObjectId(key)) {
      const doc = await GovernmentDocument.findOne({ slug: key.toLowerCase() }).select('_id');
      if (!doc) {
        throw new AppError('Application guide not found.', 404, 'GUIDE_NOT_FOUND');
      }
      docId = doc._id.toString();
    }

    const guide = await ApplicationGuide.findOne({ documentId: docId })
      .populate({
        path: 'documentId',
        populate: { path: 'categoryId', select: 'name slug icon' },
      })
      .lean();

    if (!guide) {
      throw new AppError('Application guide not found for this document.', 404, 'GUIDE_NOT_FOUND');
    }

    res.json({ success: true, data: guide });
  } catch (err) {
    next(err);
  }
}
