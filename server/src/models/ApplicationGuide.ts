import { Schema, model, Document, Types } from 'mongoose';

export interface IGuideStep {
  stepNumber: number;
  title: string;
  instructions: string;
  mode: 'online' | 'offline' | 'both';
  importantNote?: string;
  requiredItems?: string[];
  estimatedTime?: string;
}

export interface IOfficialLink {
  label: string;
  url: string;
  description?: string;
  isPrimary?: boolean;
}

export interface IApplicationGuide extends Document {
  _id: Types.ObjectId;
  documentId: Types.ObjectId;
  title: string;
  introduction: string;
  steps: IGuideStep[];
  offlineSteps?: string[];
  verificationDetails?: string;
  trackingDetails?: string;
  renewalDetails?: string;
  officialLinks: IOfficialLink[];
  verificationNote: string;
  lastVerifiedAt?: Date;
  publishedStatus: 'published' | 'draft';
  version: number;
  changeHistory: Array<{
    summary: string;
    updatedBy?: Types.ObjectId;
    updatedAt: Date;
  }>;
  createdBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const guideStepSchema = new Schema<IGuideStep>(
  {
    stepNumber: { type: Number, required: true },
    title: { type: String, required: true, trim: true },
    instructions: { type: String, required: true, trim: true },
    mode: { type: String, enum: ['online', 'offline', 'both'], default: 'online' },
    importantNote: { type: String, trim: true },
    requiredItems: [{ type: String, trim: true }],
    estimatedTime: { type: String, trim: true },
  },
  { _id: false },
);

const officialLinkSchema = new Schema<IOfficialLink>(
  {
    label: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    isPrimary: { type: Boolean, default: false },
  },
  { _id: false },
);

const applicationGuideSchema = new Schema<IApplicationGuide>(
  {
    documentId: {
      type: Schema.Types.ObjectId,
      ref: 'GovernmentDocument',
      required: true,
      unique: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    introduction: { type: String, required: true, trim: true },
    steps: [guideStepSchema],
    offlineSteps: [{ type: String, trim: true }],
    verificationDetails: { type: String, trim: true },
    trackingDetails: { type: String, trim: true },
    renewalDetails: { type: String, trim: true },
    officialLinks: [officialLinkSchema],
    verificationNote: {
      type: String,
      default:
        'EKATRA is an independent guidance assistant. Always confirm current fees and rules on the official .gov.in portal before applying.',
    },
    lastVerifiedAt: { type: Date },
    publishedStatus: { type: String, enum: ['published', 'draft'], default: 'published', index: true },
    version: { type: Number, default: 1 },
    changeHistory: [
      {
        summary: { type: String, required: true },
        updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
        updatedAt: { type: Date, default: Date.now },
        _id: false,
      },
    ],
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

export const ApplicationGuide = model<IApplicationGuide>('ApplicationGuide', applicationGuideSchema);
