import { Schema, model, Document, Types } from 'mongoose';

export type VaultVerificationStatus =
  | 'not_uploaded'
  | 'uploaded'
  | 'verification_pending'
  | 'verified_authorised'
  | 'expired';

export interface IDocumentVersion {
  versionNumber: number;
  fileStorageKey: string;
  originalFilename: string;
  mimeType: string;
  fileSize: number;
  uploadedAt: Date;
  note?: string;
}

export interface IVerificationReport {
  status: 'passed_integrity_check' | 'rejected';
  score: number;
  checks: Array<{ id: string; label: string; passed: boolean; detail: string }>;
  checkedAt: Date;
  disclaimer: string;
}

export interface IUserDocument extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  documentId?: Types.ObjectId;
  folderId?: Types.ObjectId | null;
  title: string;
  description?: string;
  category: string;
  issuingAuthority?: string;
  fileStorageKey: string;
  originalFilename: string;
  mimeType: string;
  fileExtension: string;
  fileSize: number;
  issueDate?: Date;
  expiryDate?: Date;
  verificationStatus: VaultVerificationStatus;
  verificationReport?: IVerificationReport;
  versionNumber: number;
  previousVersions: IDocumentVersion[];
  uploadedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const documentVersionSchema = new Schema<IDocumentVersion>(
  {
    versionNumber: { type: Number, required: true },
    fileStorageKey: { type: String, required: true },
    originalFilename: { type: String, required: true },
    mimeType: { type: String, required: true },
    fileSize: { type: Number, required: true },
    uploadedAt: { type: Date, default: Date.now },
    note: { type: String, trim: true, maxlength: 240 },
  },
  { _id: false },
);

const userDocumentSchema = new Schema<IUserDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    documentId: { type: Schema.Types.ObjectId, ref: 'GovernmentDocument', index: true },
    folderId: { type: Schema.Types.ObjectId, ref: 'DriveFolder', default: null, index: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, trim: true, maxlength: 500 },
    category: { type: String, required: true, trim: true, index: true },
    issuingAuthority: { type: String, trim: true, maxlength: 140 },
    fileStorageKey: { type: String, required: true, unique: true },
    originalFilename: { type: String, required: true, trim: true },
    mimeType: {
      type: String,
      required: true,
      enum: [
        'application/pdf',
        'image/jpeg',
        'image/png',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'text/plain',
        'text/csv',
      ],
    },
    fileExtension: { type: String, trim: true, uppercase: true, default: 'FILE' },
    fileSize: { type: Number, required: true, min: 1 },
    issueDate: { type: Date },
    expiryDate: { type: Date, index: true },
    verificationStatus: {
      type: String,
      enum: [
        'not_uploaded',
        'uploaded',
        'verification_pending',
        'verified_authorised',
        'expired',
      ],
      default: 'uploaded',
      index: true,
    },
    verificationReport: {
      status: { type: String, enum: ['passed_integrity_check', 'rejected'] },
      score: { type: Number },
      checks: [
        {
          id: String,
          label: String,
          passed: Boolean,
          detail: String,
          _id: false,
        },
      ],
      checkedAt: { type: Date },
      disclaimer: { type: String },
    },
    versionNumber: { type: Number, default: 1 },
    previousVersions: [documentVersionSchema],
    uploadedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

userDocumentSchema.index({ userId: 1, title: 'text', description: 'text', category: 'text' });

export const UserDocument = model<IUserDocument>('UserDocument', userDocumentSchema);
