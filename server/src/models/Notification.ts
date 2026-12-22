import { Schema, model, Document, Types } from 'mongoose';

export type NotificationType =
  | 'expiry_reminder'
  | 'renewal_reminder'
  | 'checklist_reminder'
  | 'follow_up'
  | 'custom'
  | 'system';

export interface INotification extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  title: string;
  message: string;
  notificationType: NotificationType;
  relatedDocumentId?: Types.ObjectId;
  scheduledAt: Date;
  readAt?: Date;
  channel: 'in_app' | 'email_ready';
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    message: { type: String, required: true, trim: true, maxlength: 600 },
    notificationType: {
      type: String,
      enum: [
        'expiry_reminder',
        'renewal_reminder',
        'checklist_reminder',
        'follow_up',
        'custom',
        'system',
      ],
      default: 'custom',
      index: true,
    },
    relatedDocumentId: { type: Schema.Types.ObjectId, ref: 'GovernmentDocument' },
    scheduledAt: { type: Date, default: Date.now, index: true },
    readAt: { type: Date },
    channel: { type: String, enum: ['in_app', 'email_ready'], default: 'in_app' },
  },
  { timestamps: true },
);

export const Notification = model<INotification>('Notification', notificationSchema);
