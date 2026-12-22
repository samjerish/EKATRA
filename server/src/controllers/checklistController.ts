import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { UserChecklist } from '../models/UserChecklist.js';
import { GovernmentDocument } from '../models/GovernmentDocument.js';
import { UserRecommendation } from '../models/UserRecommendation.js';
import { checklistCreateSchema, checklistUpdateSchema } from '../utils/validation.js';
import { AppError, isValidObjectId } from '../utils/errors.js';

export async function listChecklist(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.userId!;
    const { lifeStage, status } = req.query as Record<string, string | undefined>;
    const filter: Record<string, unknown> = { userId };

    if (lifeStage) filter.lifeStage = lifeStage;
    if (status) filter.status = status;

    const items = await UserChecklist.find(filter)
      .populate({
        path: 'documentId',
        select: 'name slug shortName categoryId fees onlineAvailable officialApplicationUrl hasExpiry typicalValidity',
        populate: { path: 'categoryId', select: 'name slug icon' },
      })
      .sort({ createdAt: -1 })
      .lean();

    const allUserItems = await UserChecklist.find({ userId }).select('status').lean();
    const applicable = allUserItems.filter((i) => i.status !== 'not_applicable');
    const completed = applicable.filter((i) => i.status === 'completed').length;
    const pending = applicable.filter(
      (i) => i.status === 'pending' || i.status === 'in_progress',
    ).length;

    res.json({
      success: true,
      data: items,
      summary: {
        total: allUserItems.length,
        applicable: applicable.length,
        completed,
        pending,
        notApplicable: allUserItems.length - applicable.length,
        completionPercentage:
          applicable.length > 0 ? Math.round((completed / applicable.length) * 100) : 0,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function addChecklistItem(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.userId!;
    const data = checklistCreateSchema.parse(req.body);

    if (!data.documentId && !data.customTitle) {
      throw new AppError(
        'Either a documentId or a customTitle is required.',
        400,
        'VALIDATION_ERROR',
      );
    }

    if (data.documentId) {
      const doc = await GovernmentDocument.findById(data.documentId);
      if (!doc) {
        throw new AppError('Referenced government document does not exist.', 404, 'DOCUMENT_NOT_FOUND');
      }

      const existing = await UserChecklist.findOne({ userId, documentId: doc._id });
      if (existing) {
        throw new AppError('This document is already in your checklist.', 409, 'ALREADY_IN_CHECKLIST');
      }

      const item = await UserChecklist.create({
        userId,
        documentId: doc._id,
        isCustom: false,
        lifeStage: data.lifeStage || doc.lifeStages?.[0] || 'turning_18',
        status: data.status,
        completionDate: data.status === 'completed' ? new Date() : undefined,
        notes: data.notes,
      });

      await UserRecommendation.updateOne(
        { userId, documentId: doc._id },
        { $set: { status: 'added_to_checklist' } },
      );

      const populated = await item.populate({
        path: 'documentId',
        populate: { path: 'categoryId', select: 'name slug icon' },
      });

      res.status(201).json({ success: true, data: populated });
      return;
    }

    const customItem = await UserChecklist.create({
      userId,
      isCustom: true,
      customTitle: data.customTitle,
      customCategory: data.customCategory || 'Custom',
      lifeStage: data.lifeStage,
      status: data.status,
      completionDate: data.status === 'completed' ? new Date() : undefined,
      notes: data.notes,
    });

    res.status(201).json({ success: true, data: customItem });
  } catch (err) {
    next(err);
  }
}

export async function updateChecklistItem(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      throw new AppError('Invalid checklist item ID.', 400, 'INVALID_ID');
    }

    const data = checklistUpdateSchema.parse(req.body);
    const item = await UserChecklist.findOne({ _id: id, userId });
    if (!item) {
      throw new AppError('Checklist item not found.', 404, 'NOT_FOUND');
    }

    if (data.status !== undefined) {
      item.status = data.status;
      if (data.status === 'completed' && !item.completionDate) {
        item.completionDate = new Date();
      } else if (data.status !== 'completed') {
        item.completionDate = undefined;
      }
    }
    if (data.lifeStage !== undefined) item.lifeStage = data.lifeStage;
    if (data.notes !== undefined) item.notes = data.notes || undefined;
    if (data.customTitle !== undefined && item.isCustom) item.customTitle = data.customTitle;
    if (data.completionDate !== undefined) {
      item.completionDate = data.completionDate ? new Date(data.completionDate) : undefined;
    }

    await item.save();
    const populated = await item.populate({
      path: 'documentId',
      populate: { path: 'categoryId', select: 'name slug icon' },
    });

    res.json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
}

export async function deleteChecklistItem(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      throw new AppError('Invalid checklist item ID.', 400, 'INVALID_ID');
    }

    const item = await UserChecklist.findOneAndDelete({ _id: id, userId });
    if (!item) {
      throw new AppError('Checklist item not found.', 404, 'NOT_FOUND');
    }

    if (item.documentId) {
      await UserRecommendation.updateOne(
        { userId, documentId: item.documentId },
        { $set: { status: 'active' } },
      );
    }

    res.json({ success: true, message: 'Checklist item removed.' });
  } catch (err) {
    next(err);
  }
}
