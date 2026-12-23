import { Schema, model, Document, Types } from 'mongoose';

export type VerificationLabel = 'verified_source' | 'partially_verified' | 'requires_verification';

export interface IApplicationStep {
  stepNumber: number;
  title: string;
  description: string;
  mode: 'online' | 'offline' | 'both';
  tip?: string;
}

export interface IRequiredDocumentItem {
  key: string;
  label: string;
  description?: string;
  mandatory: boolean;
  acceptedAlternatives: string[];
  acceptedFormats: string[];
  categoryHint?: string;
}

export interface IGovernmentDocument extends Document {
  _id: Types.ObjectId;
  slug: string;
  name: string;
  shortName?: string;
  categoryId: Types.ObjectId;
  description: string;
  purpose: string;
  benefits: string[];
  eligibility: string[];
  requiredDocuments: string[];
  requiredDocumentItems?: IRequiredDocumentItem[];
  requirementsUpdatedAt?: Date;
  requirementsSourceLabel?: string;
  requirementsSourceUrl?: string;
  issuingAuthority: string;
  onlineAvailable: boolean;
  officialApplicationUrl?: string;
  officialInformationUrl?: string;
  applicationSteps: IApplicationStep[];
  offlineProcedure?: string;
  verificationAndAppointment?: string;
  trackingProcedure?: string;
  fees: string;
  processingTime?: string;
  renewalInformation?: string;
  applicableStates: string[];
  ageGroup?: string;
  ageLabel?: string;
  ageSortOrder?: number;
  lifeStages: string[];
  tags: string[];
  faqs: Array<{ question: string; answer: string }>;
  hasExpiry: boolean;
  typicalValidity?: string;
  verificationStatus: VerificationLabel;
  lastVerifiedAt?: Date;
  publishedStatus: 'published' | 'draft';
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const applicationStepSchema = new Schema<IApplicationStep>(
  {
    stepNumber: { type: Number, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    mode: { type: String, enum: ['online', 'offline', 'both'], default: 'online' },
    tip: { type: String, trim: true },
  },
  { _id: false },
);

const governmentDocumentSchema = new Schema<IGovernmentDocument>(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    name: { type: String, required: true, trim: true, index: true },
    shortName: { type: String, trim: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'DocumentCategory', required: true, index: true },
    description: { type: String, required: true, trim: true },
    purpose: { type: String, required: true, trim: true },
    benefits: [{ type: String, trim: true }],
    eligibility: [{ type: String, trim: true }],
    requiredDocuments: [{ type: String, trim: true }],
    requiredDocumentItems: [
      {
        key: { type: String, required: true, trim: true },
        label: { type: String, required: true, trim: true },
        description: { type: String, trim: true },
        mandatory: { type: Boolean, default: true },
        acceptedAlternatives: [{ type: String, trim: true }],
        acceptedFormats: [{ type: String, trim: true }],
        categoryHint: { type: String, trim: true },
        _id: false,
      },
    ],
    requirementsUpdatedAt: { type: Date },
    requirementsSourceLabel: { type: String, trim: true },
    requirementsSourceUrl: { type: String, trim: true },
    issuingAuthority: { type: String, required: true, trim: true },
    onlineAvailable: { type: Boolean, default: true },
    officialApplicationUrl: { type: String, trim: true },
    officialInformationUrl: { type: String, trim: true },
    applicationSteps: [applicationStepSchema],
    offlineProcedure: { type: String, trim: true },
    verificationAndAppointment: { type: String, trim: true },
    trackingProcedure: { type: String, trim: true },
    fees: { type: String, required: true, trim: true },
    processingTime: { type: String, trim: true },
    renewalInformation: { type: String, trim: true },
    applicableStates: [{ type: String, trim: true }],
    ageGroup: { type: String, trim: true, default: '18_plus', index: true },
    ageLabel: { type: String, trim: true, default: '18+ Years' },
    ageSortOrder: { type: Number, default: 100, index: true },
    lifeStages: [{ type: String, trim: true, index: true }],
    tags: [{ type: String, trim: true, lowercase: true }],
    faqs: [
      {
        question: { type: String, required: true, trim: true },
        answer: { type: String, required: true, trim: true },
        _id: false,
      },
    ],
    hasExpiry: { type: Boolean, default: false },
    typicalValidity: { type: String, trim: true },
    verificationStatus: {
      type: String,
      enum: ['verified_source', 'partially_verified', 'requires_verification'],
      default: 'partially_verified',
    },
    lastVerifiedAt: { type: Date },
    publishedStatus: { type: String, enum: ['published', 'draft'], default: 'published', index: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

governmentDocumentSchema.index({ name: 'text', description: 'text', purpose: 'text', tags: 'text' });

export const GovernmentDocument = model<IGovernmentDocument>(
  'GovernmentDocument',
  governmentDocumentSchema,
);
