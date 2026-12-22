import { Schema, model, Document, Types } from 'mongoose';

export type ChecklistStatus = 'completed' | 'pending' | 'in_progress' | 'not_applicable';

export interface IUserChecklist extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  documentId?: Types.ObjectId;
  isCustom: boolean;
  customTitle?: string;
  customCategory?: string;
  lifeStage: string;
  status: ChecklistStatus;
  completionDate?: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const userChecklistSchema = new Schema<IUserChecklist>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    documentId: { type: Schema.Types.ObjectId, ref: 'GovernmentDocument', index: true },
    isCustom: { type: Boolean, default: false },
    customTitle: { type: String, trim: true, maxlength: 140 },
    customCategory: { type: String, trim: true, maxlength: 80 },
    lifeStage: {
      type: String,
      enum: [
        'childhood',
        'education',
        'turning_18',
        'higher_education',
        'employment',
        'marriage',
        'family',
        'property_ownership',
        'retirement',
      ],
      required: true,
      default: 'turning_18',
      index: true,
    },
    status: {
      type: String,
      enum: ['completed', 'pending', 'in_progress', 'not_applicable'],
      default: 'pending',
      index: true,
    },
    completionDate: { type: Date },
    notes: { type: String, trim: true, maxlength: 600 },
  },
  { timestamps: true },
);

userChecklistSchema.index(
  { userId: 1, documentId: 1 },
  { unique: true, partialFilterExpression: { documentId: { $exists: true, $type: 'objectId' } } },
);

export const UserChecklist = model<IUserChecklist>('UserChecklist', userChecklistSchema);
