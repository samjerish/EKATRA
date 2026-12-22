import { Schema, model, Document, Types } from 'mongoose';

export interface IDriveFolder extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  name: string;
  parentId?: Types.ObjectId | null;
  category: string;
  createdAt: Date;
  updatedAt: Date;
}

const driveFolderSchema = new Schema<IDriveFolder>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    parentId: { type: Schema.Types.ObjectId, ref: 'DriveFolder', default: null, index: true },
    category: { type: String, trim: true, default: 'Other Documents' },
  },
  { timestamps: true },
);

driveFolderSchema.index({ userId: 1, parentId: 1, name: 1 }, { unique: true });

export const DriveFolder = model<IDriveFolder>('DriveFolder', driveFolderSchema);
