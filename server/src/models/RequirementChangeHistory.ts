import { Schema, model, Document, Types } from 'mongoose';
import { IRequiredDocumentItem } from './GovernmentDocument.js';

export interface IRequirementModifiedEntry {
  key: string;
  label: string;
  changes: string[];
}

export interface IRequirementChangeHistory extends Document {
  _id: Types.ObjectId;
  documentId: Types.ObjectId;
  documentSlug: string;
  documentName: string;
  previousItems: IRequiredDocumentItem[];
  newItems: IRequiredDocumentItem[];
  addedItems: string[];
  removedItems: string[];
  modifiedItems: IRequirementModifiedEntry[];
  adminId?: string;
  adminUsername: string;
  officialSourceLabel?: string;
  officialSourceUrl?: string;
  verifiedAt?: Date;
  changedAt: Date;
}

const itemSubSchema = new Schema<IRequiredDocumentItem>(
  {
    key: { type: String, required: true },
    label: { type: String, required: true },
    description: { type: String },
    mandatory: { type: Boolean, required: true },
    acceptedAlternatives: [{ type: String }],
    acceptedFormats: [{ type: String }],
    categoryHint: { type: String },
  },
  { _id: false },
);

const requirementChangeHistorySchema = new Schema<IRequirementChangeHistory>({
  documentId: {
    type: Schema.Types.ObjectId,
    ref: 'GovernmentDocument',
    required: true,
    index: true,
  },
  documentSlug: { type: String, required: true, index: true },
  documentName: { type: String, required: true },
  previousItems: [itemSubSchema],
  newItems: [itemSubSchema],
  addedItems: [{ type: String }],
  removedItems: [{ type: String }],
  modifiedItems: [
    {
      key: { type: String, required: true },
      label: { type: String, required: true },
      changes: [{ type: String }],
      _id: false,
    },
  ],
  adminId: { type: String },
  adminUsername: { type: String, required: true },
  officialSourceLabel: { type: String },
  officialSourceUrl: { type: String },
  verifiedAt: { type: Date },
  changedAt: { type: Date, default: Date.now, index: true },
});

export const RequirementChangeHistory = model<IRequirementChangeHistory>(
  'RequirementChangeHistory',
  requirementChangeHistorySchema,
);
