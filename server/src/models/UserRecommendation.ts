import { Schema, model, Document, Types } from 'mongoose';

export interface IUserRecommendation extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  documentId: Types.ObjectId;
  reason: string;
  matchedRule: string;
  priority: 'high' | 'medium' | 'low';
  status: 'active' | 'added_to_checklist' | 'dismissed';
  source: 'rule_engine' | 'ai_engine';
  createdAt: Date;
  updatedAt: Date;
}

const userRecommendationSchema = new Schema<IUserRecommendation>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    documentId: { type: Schema.Types.ObjectId, ref: 'GovernmentDocument', required: true },
    reason: { type: String, required: true, trim: true },
    matchedRule: { type: String, required: true, trim: true },
    priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
    status: {
      type: String,
      enum: ['active', 'added_to_checklist', 'dismissed'],
      default: 'active',
    },
    source: { type: String, enum: ['rule_engine', 'ai_engine'], default: 'rule_engine' },
  },
  { timestamps: true },
);

userRecommendationSchema.index({ userId: 1, documentId: 1 }, { unique: true });

export const UserRecommendation = model<IUserRecommendation>(
  'UserRecommendation',
  userRecommendationSchema,
);
