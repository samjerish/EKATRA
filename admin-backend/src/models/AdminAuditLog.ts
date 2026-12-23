import { Schema, model, Document, Types } from 'mongoose';

export interface IAdminAuditLog extends Document {
  _id: Types.ObjectId;
  adminId?: Types.ObjectId;
  username: string;
  action: string;
  result: 'success' | 'denied' | 'error';
  ipAddress?: string;
  detail?: string;
  timestamp: Date;
}

const adminAuditLogSchema = new Schema<IAdminAuditLog>({
  adminId: { type: Schema.Types.ObjectId, ref: 'AdminUser', index: true },
  username: { type: String, required: true },
  action: { type: String, required: true, index: true },
  result: { type: String, enum: ['success', 'denied', 'error'], required: true },
  ipAddress: { type: String },
  detail: { type: String },
  timestamp: { type: Date, default: Date.now, index: true },
});

export const AdminAuditLog = model<IAdminAuditLog>('AdminAuditLog', adminAuditLogSchema);
