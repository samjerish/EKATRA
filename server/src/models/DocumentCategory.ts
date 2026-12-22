import { Schema, model, Document, Types } from 'mongoose';

export interface IDocumentCategory extends Document {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  description: string;
  icon: string;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const documentCategorySchema = new Schema<IDocumentCategory>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, index: true },
    description: { type: String, required: true, trim: true },
    icon: { type: String, required: true, default: 'FileText' },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const DocumentCategory = model<IDocumentCategory>('DocumentCategory', documentCategorySchema);
