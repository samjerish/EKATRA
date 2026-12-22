import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { UserRecommendation } from '../models/UserRecommendation.js';
import { syncRecommendationsForUser } from '../services/recommendationEngine.js';
import { AppError, isValidObjectId } from '../utils/errors.js';

export async function getRecommendations(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const items = await syncRecommendationsForUser(req.user!);
    res.json({
      success: true,
      data: items,
      engine: {
        type: 'rule_based',
        aiReady: true,
        note: 'Generated from your profile, age range, education, employment status, and life events.',
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function dismissRecommendation(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      throw new AppError('Invalid recommendation ID.', 400, 'INVALID_ID');
    }

    const updated = await UserRecommendation.findOneAndUpdate(
      { _id: id, userId: req.userId },
      { $set: { status: 'dismissed' } },
      { new: true },
    );

    if (!updated) {
      throw new AppError('Recommendation not found.', 404, 'NOT_FOUND');
    }

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}
