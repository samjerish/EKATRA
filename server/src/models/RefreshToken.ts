import { Schema, model, Document, Types } from 'mongoose';

export interface IRefreshToken extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  sessionId: string;
  tokenHash: string;
  expiresAt: Date;
  revokedAt?: Date;
  lastActiveAt: Date;
  userAgent?: string;
  deviceInformation?: string;
  ipAddress?: string;
  createdAt: Date;
}

const refreshTokenSchema = new Schema<IRefreshToken>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    sessionId: { type: String, required: true, unique: true, index: true },
    tokenHash: { type: String, required: true, unique: true, index: true },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
    revokedAt: { type: Date },
    lastActiveAt: { type: Date, default: Date.now },
    userAgent: { type: String },
    deviceInformation: { type: String },
    ipAddress: { type: String },
  },
  { timestamps: true },
);

export const RefreshToken = model<IRefreshToken>('RefreshToken', refreshTokenSchema);
