import { Request, Response, NextFunction } from 'express';
import { DocumentCategory } from '../models/DocumentCategory.js';
import { GovernmentDocument } from '../models/GovernmentDocument.js';
import { ApplicationGuide } from '../models/ApplicationGuide.js';
import { AppError, isValidObjectId } from '../utils/errors.js';
import { escapeRegex } from '../utils/validation.js';

export async function listCategories(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const categories = await DocumentCategory.find().sort({ sortOrder: 1, name: 1 }).lean();
    const counts = await GovernmentDocument.aggregate([
      { $match: { publishedStatus: 'published' } },
      { $group: { _id: '$categoryId', count: { $sum: 1 } } },
    ]);
    const countMap = new Map<string, number>();
    for (const item of counts) {
      countMap.set(String(item._id), item.count);
    }

    res.json({
      success: true,
      data: categories.map((c) => ({
        ...c,
        documentCount: countMap.get(String(c._id)) || 0,
      })),
    });
  } catch (err) {
    next(err);
  }
}

export async function listDocuments(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const {
      search,
      category,
      lifeStage,
      onlineOnly,
      verificationStatus,
      page = '1',
      limit = '50',
    } = req.query as Record<string, string | undefined>;

    const filter: Record<string, unknown> = { publishedStatus: 'published' };

    if (category) {
      if (isValidObjectId(category)) {
        filter.categoryId = category;
      } else {
        const cat = await DocumentCategory.findOne({ slug: category }).select('_id');
        if (cat) {
          filter.categoryId = cat._id;
        } else {
          res.json({ success: true, data: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } });
          return;
        }
      }
    }

    if (lifeStage) {
      filter.lifeStages = lifeStage;
    }

    if (onlineOnly === 'true') {
      filter.onlineAvailable = true;
    }

    if (verificationStatus) {
      filter.verificationStatus = verificationStatus;
    }

    if (search && search.trim()) {
      const safe = escapeRegex(search.trim());
      filter.$or = [
        { name: { $regex: safe, $options: 'i' } },
        { shortName: { $regex: safe, $options: 'i' } },
        { description: { $regex: safe, $options: 'i' } },
        { purpose: { $regex: safe, $options: 'i' } },
        { tags: { $regex: safe, $options: 'i' } },
      ];
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 50));
    const skip = (pageNum - 1) * limitNum;

    const [items, total] = await Promise.all([
      GovernmentDocument.find(filter)
        .populate('categoryId', 'name slug icon')
        .sort({ ageSortOrder: 1, name: 1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      GovernmentDocument.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: items,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getDocumentById(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const idOrSlug = req.params.id;
    const query = isValidObjectId(idOrSlug)
      ? { _id: idOrSlug }
      : { slug: idOrSlug.toLowerCase() };

    const doc = await GovernmentDocument.findOne(query)
      .populate('categoryId', 'name slug icon description')
      .lean();

    if (!doc) {
      throw new AppError('Government document not found.', 404, 'DOCUMENT_NOT_FOUND');
    }

    const guide = await ApplicationGuide.findOne({
      documentId: doc._id,
      publishedStatus: 'published',
    })
      .select('_id title lastVerifiedAt steps officialLinks')
      .lean();

    res.json({
      success: true,
      data: {
        ...doc,
        guideSummary: guide
          ? {
              id: guide._id,
              title: guide.title,
              stepCount: guide.steps?.length || 0,
              lastVerifiedAt: guide.lastVerifiedAt,
            }
          : null,
      },
    });
  } catch (err) {
    next(err);
  }
}
