import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { DriveFolder } from '../models/DriveFolder.js';
import { UserDocument } from '../models/UserDocument.js';
import { AppError, isValidObjectId } from '../utils/errors.js';
import { z } from 'zod';

const createFolderSchema = z.object({
  name: z.string().trim().min(1, 'Folder name is required').max(80),
  parentId: z.string().regex(/^[a-fA-F0-9]{24}$/).nullable().optional(),
  category: z.string().trim().max(80).optional(),
});

const renameFolderSchema = z.object({
  name: z.string().trim().min(1, 'Folder name is required').max(80),
});

export async function listDriveFolders(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.userId!;
    const { parentId } = req.query as { parentId?: string };
    const filter: Record<string, unknown> = { userId };

    if (parentId === 'all') {
      // return every folder for dropdowns/breadcrumbs
    } else if (parentId && isValidObjectId(parentId)) {
      filter.parentId = parentId;
    } else if (parentId === 'root') {
      filter.parentId = null;
    }

    const folders = await DriveFolder.find(filter).sort({ name: 1 }).lean();
    res.json({ success: true, data: folders });
  } catch (err) {
    next(err);
  }
}

export async function createDriveFolder(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.userId!;
    const data = createFolderSchema.parse(req.body);

    if (data.parentId) {
      const parent = await DriveFolder.findOne({ _id: data.parentId, userId });
      if (!parent) {
        throw new AppError('Parent folder not found.', 404, 'PARENT_NOT_FOUND');
      }
    }

    const folder = await DriveFolder.create({
      userId,
      name: data.name,
      parentId: data.parentId || null,
      category: data.category || 'Other Documents',
    });

    res.status(201).json({ success: true, data: folder });
  } catch (err) {
    next(err);
  }
}

export async function renameDriveFolder(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      throw new AppError('Invalid folder ID.', 400, 'INVALID_ID');
    }
    const data = renameFolderSchema.parse(req.body);

    const updated = await DriveFolder.findOneAndUpdate(
      { _id: id, userId: req.userId },
      { $set: { name: data.name } },
      { new: true },
    );

    if (!updated) {
      throw new AppError('Folder not found.', 404, 'NOT_FOUND');
    }

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteDriveFolder(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      throw new AppError('Invalid folder ID.', 400, 'INVALID_ID');
    }

    const folder = await DriveFolder.findOne({ _id: id, userId });
    if (!folder) {
      throw new AppError('Folder not found.', 404, 'NOT_FOUND');
    }

    // Move direct child files & subfolders up to parent instead of deleting user data
    await Promise.all([
      UserDocument.updateMany(
        { userId, folderId: folder._id },
        { $set: { folderId: folder.parentId || null } },
      ),
      DriveFolder.updateMany(
        { userId, parentId: folder._id },
        { $set: { parentId: folder.parentId || null } },
      ),
      folder.deleteOne(),
    ]);

    res.json({
      success: true,
      message: 'Folder removed. Any files inside were moved to the parent folder.',
    });
  } catch (err) {
    next(err);
  }
}
