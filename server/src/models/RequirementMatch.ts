import { Schema, model, Document, Types } from 'mongoose';

export interface IRequirementMatch extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  documentId: Types.ObjectId;
  mappings: Array<{
    requirementKey: string;
    userDocumentId?: Types.ObjectId | null;
    manualStatus?: 'needs_updating' | null;
  }>;
  updatedAt: Date;
}

const requirementMatchSchema = new Schema<IRequirementMatch>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    documentId: { type: Schema.Types.ObjectId, ref: 'GovernmentDocument', required: true, index: true },
    mappings: [
      {
        requirementKey: { type: String, required: true },
        userDocumentId: { type: Schema.Types.ObjectId, ref: 'UserDocument', default: null },
        manualStatus: { type: String, enum: ['needs_updating', null], default: null },
        _id: false,
      },
    ],
  },
  { timestamps: true },
);

requirementMatchSchema.index({ userId: 1, documentId: 1 }, { unique: true });

export const RequirementMatch = model<IRequirementMatch>('RequirementMatch', requirementMatchSchema);
