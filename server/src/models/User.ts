import { Schema, model, Document, Types } from 'mongoose';

export type UserRole = 'citizen' | 'admin';

export interface IUserProfile {
  ageRange?: 'under_18' | '18_25' | '26_35' | '36_50' | '51_60' | 'above_60';
  educationLevel?: 'school' | 'high_school' | 'undergraduate' | 'postgraduate' | 'other';
  employmentStatus?: 'student' | 'salaried' | 'self_employed' | 'business_owner' | 'homemaker' | 'retired' | 'seeking';
  lifeEvents?: string[];
  interestedCategories?: string[];
}

export interface IUser extends Document {
  _id: Types.ObjectId;
  fullName: string;
  email: string;
  passwordHash: string;
  phone?: string;
  age?: number;
  ageConsentAt?: Date;
  accountStatus: 'active' | 'inactive';
  state: string;
  preferredLanguage: string;
  role: UserRole;
  profile: IUserProfile;
  privacyConsentAt: Date;
  emailNotificationsEnabled: boolean;
  reminderDaysBeforeExpiry: number;
  avatarStorageKey?: string;
  mfaEnabled: boolean;
  mfaSecret?: string;
  passwordResetTokenHash?: string;
  passwordResetExpiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },
    phone: { type: String, trim: true, maxlength: 20 },
    age: { type: Number, min: 1, max: 120 },
    ageConsentAt: { type: Date },
    accountStatus: { type: String, enum: ['active', 'inactive'], default: 'active', index: true },
    state: { type: String, required: true, trim: true, default: 'Maharashtra' },
    preferredLanguage: { type: String, required: true, trim: true, default: 'English' },
    role: { type: String, enum: ['citizen', 'admin'], default: 'citizen', index: true },
    profile: {
      ageRange: {
        type: String,
        enum: ['under_18', '18_25', '26_35', '36_50', '51_60', 'above_60'],
        default: '18_25',
      },
      educationLevel: {
        type: String,
        enum: ['school', 'high_school', 'undergraduate', 'postgraduate', 'other'],
        default: 'undergraduate',
      },
      employmentStatus: {
        type: String,
        enum: [
          'student',
          'salaried',
          'self_employed',
          'business_owner',
          'homemaker',
          'retired',
          'seeking',
        ],
        default: 'student',
      },
      lifeEvents: [{ type: String, trim: true }],
      interestedCategories: [{ type: String, trim: true }],
    },
    privacyConsentAt: { type: Date, required: true, default: Date.now },
    emailNotificationsEnabled: { type: Boolean, default: true },
    reminderDaysBeforeExpiry: { type: Number, default: 60, min: 7, max: 365 },
    avatarStorageKey: { type: String },
    mfaEnabled: { type: Boolean, default: false },
    mfaSecret: { type: String, select: false },
    passwordResetTokenHash: { type: String, select: false },
    passwordResetExpiresAt: { type: Date, select: false },
  },
  { timestamps: true },
);

export const User = model<IUser>('User', userSchema);
