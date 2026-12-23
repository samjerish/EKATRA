import { Schema, model, Document, Types } from 'mongoose';

export type AdminAccountRole = 'super_admin' | 'member_auditor';

export interface IAdminUser extends Document {
  _id: Types.ObjectId;
  username: string;
  passwordHash: string;
  role: AdminAccountRole;
  mfaEnabled: boolean;
  mfaSecret?: string;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const adminUserSchema = new Schema<IAdminUser>(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ['super_admin', 'member_auditor'],
      default: 'member_auditor',
    },
    mfaEnabled: { type: Boolean, default: false },
    mfaSecret: { type: String, select: false },
    lastLoginAt: { type: Date },
  },
  { timestamps: true },
);

export const AdminUser = model<IAdminUser>('AdminUser', adminUserSchema);
