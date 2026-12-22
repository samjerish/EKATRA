import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { Notification } from '../models/Notification.js';
import { notificationCreateSchema } from '../utils/validation.js';
import { AppError, isValidObjectId } from '../utils/errors.js';

export async function listNotifications(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.userId!;
    const items = await Notification.find({ userId })
      .populate('relatedDocumentId', 'name slug')
      .sort({ readAt: 1, scheduledAt: 1 })
      .limit(100)
      .lean();

    const unreadCount = items.filter((n) => !n.readAt).length;
    res.json({ success: true, data: items, unreadCount });
  } catch (err) {
    next(err);
  }
}

export async function createReminder(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = notificationCreateSchema.parse(req.body);
    const notification = await Notification.create({
      userId: req.userId!,
      title: data.title,
      message: data.message,
      notificationType: data.notificationType,
      scheduledAt: new Date(data.scheduledAt),
      relatedDocumentId: data.relatedDocumentId,
      channel: 'in_app',
    });

    res.status(201).json({ success: true, data: notification });
  } catch (err) {
    next(err);
  }
}

export async function markNotificationRead(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      throw new AppError('Invalid notification ID.', 400, 'INVALID_ID');
    }

    const updated = await Notification.findOneAndUpdate(
      { _id: id, userId: req.userId },
      { $set: { readAt: new Date() } },
      { new: true },
    );

    if (!updated) {
      throw new AppError('Notification not found.', 404, 'NOT_FOUND');
    }

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function markAllNotificationsRead(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await Notification.updateMany(
      { userId: req.userId, readAt: { $exists: false } },
      { $set: { readAt: new Date() } },
    );
    res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (err) {
    next(err);
  }
}

export async function deleteNotification(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      throw new AppError('Invalid notification ID.', 400, 'INVALID_ID');
    }

    const deleted = await Notification.findOneAndDelete({ _id: id, userId: req.userId });
    if (!deleted) {
      throw new AppError('Notification not found.', 404, 'NOT_FOUND');
    }

    res.json({ success: true, message: 'Reminder removed.' });
  } catch (err) {
    next(err);
  }
}
