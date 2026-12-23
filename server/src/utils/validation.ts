import { z } from 'zod';

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi (NCT)',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
];

const ekatraEmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .transform((val) => {
    if (!val.includes('@')) return `${val}@ekatra.com`;
    return val;
  })
  .pipe(
    z
      .string()
      .email('Enter a valid @ekatra.com email ID')
      .refine((v) => v.endsWith('@ekatra.com'), {
        message: 'Please use your dedicated @ekatra.com email ID (e.g., name@ekatra.com)',
      }),
  );

export function ageToAgeRange(
  age: number,
): 'under_18' | '18_25' | '26_35' | '36_50' | '51_60' | 'above_60' {
  if (age < 18) return 'under_18';
  if (age <= 25) return '18_25';
  if (age <= 35) return '26_35';
  if (age <= 50) return '36_50';
  if (age <= 60) return '51_60';
  return 'above_60';
}

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  email: ekatraEmailSchema,
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
    .regex(/[0-9]/, 'Password must include at least one number'),
  age: z.coerce
    .number({ invalid_type_error: 'Enter your age' })
    .int('Age must be a whole number')
    .min(1, 'Age must be between 1 and 120')
    .max(120, 'Age must be between 1 and 120'),
  phone: z
    .string()
    .trim()
    .min(8, 'Phone number is required')
    .max(20)
    .regex(/^[+\d\s-]{8,18}$/, 'Enter a valid phone number'),
  state: z.string().trim().min(2, 'State is required').max(80),
  preferredLanguage: z.string().trim().min(2).max(40).default('English'),
  privacyConsent: z.literal(true, {
    errorMap: () => ({ message: 'Privacy consent is required under DPDP guidelines' }),
  }),
});

export const loginSchema = z.object({
  email: ekatraEmailSchema,
  password: z.string().min(1, 'Password is required'),
  mfaCode: z.string().trim().optional(),
});

export const forgotPasswordSchema = z.object({
  email: ekatraEmailSchema,
});

export const resetPasswordSchema = z.object({
  token: z.string().min(16, 'Invalid reset token'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
    .regex(/[0-9]/, 'Password must include at least one number'),
});

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(20).optional().or(z.literal('')),
  age: z.coerce.number().int().min(1).max(120).optional(),
  state: z.string().trim().min(2).max(80).optional(),
  preferredLanguage: z.string().trim().min(2).max(40).optional(),
  emailNotificationsEnabled: z.boolean().optional(),
  reminderDaysBeforeExpiry: z.number().int().min(7).max(365).optional(),
  profile: z
    .object({
      ageRange: z
        .enum(['under_18', '18_25', '26_35', '36_50', '51_60', 'above_60'])
        .optional(),
      educationLevel: z
        .enum(['school', 'high_school', 'undergraduate', 'postgraduate', 'other'])
        .optional(),
      employmentStatus: z
        .enum([
          'student',
          'salaried',
          'self_employed',
          'business_owner',
          'homemaker',
          'retired',
          'seeking',
        ])
        .optional(),
      lifeEvents: z.array(z.string().trim().max(60)).max(15).optional(),
      interestedCategories: z.array(z.string().trim().max(60)).max(15).optional(),
    })
    .optional(),
});

export const checklistCreateSchema = z.object({
  documentId: z.string().regex(/^[a-fA-F0-9]{24}$/).optional(),
  isCustom: z.boolean().optional(),
  customTitle: z.string().trim().min(2).max(140).optional(),
  customCategory: z.string().trim().max(80).optional(),
  lifeStage: z
    .enum([
      'childhood',
      'education',
      'turning_18',
      'higher_education',
      'employment',
      'marriage',
      'family',
      'property_ownership',
      'retirement',
    ])
    .default('turning_18'),
  status: z.enum(['completed', 'pending', 'in_progress', 'not_applicable']).default('pending'),
  notes: z.string().trim().max(600).optional(),
});

export const checklistUpdateSchema = z.object({
  status: z.enum(['completed', 'pending', 'in_progress', 'not_applicable']).optional(),
  lifeStage: z
    .enum([
      'childhood',
      'education',
      'turning_18',
      'higher_education',
      'employment',
      'marriage',
      'family',
      'property_ownership',
      'retirement',
    ])
    .optional(),
  notes: z.string().trim().max(600).optional().or(z.literal('')),
  customTitle: z.string().trim().min(2).max(140).optional(),
  completionDate: z.string().optional().nullable(),
});

export const notificationCreateSchema = z.object({
  title: z.string().trim().min(2).max(140),
  message: z.string().trim().min(2).max(600),
  notificationType: z
    .enum(['expiry_reminder', 'renewal_reminder', 'checklist_reminder', 'follow_up', 'custom'])
    .default('custom'),
  scheduledAt: z.string().datetime().or(z.string().min(8)),
  relatedDocumentId: z.string().regex(/^[a-fA-F0-9]{24}$/).optional(),
});

export const adminDocumentSchema = z.object({
  name: z.string().trim().min(2).max(140),
  slug: z.string().trim().min(2).max(100).regex(/^[a-z0-9-]+$/).optional(),
  shortName: z.string().trim().max(40).optional(),
  categoryId: z.string().regex(/^[a-fA-F0-9]{24}$/),
  description: z.string().trim().min(10).max(1000),
  purpose: z.string().trim().min(5).max(1000),
  benefits: z.array(z.string().trim()).optional(),
  eligibility: z.array(z.string().trim()).optional(),
  requiredDocuments: z.array(z.string().trim()).optional(),
  issuingAuthority: z.string().trim().min(2).max(200),
  onlineAvailable: z.boolean().default(true),
  officialApplicationUrl: z.string().url().optional().or(z.literal('')),
  officialInformationUrl: z.string().url().optional().or(z.literal('')),
  fees: z.string().trim().min(1).max(500),
  processingTime: z.string().trim().max(200).optional(),
  renewalInformation: z.string().trim().max(1000).optional(),
  offlineProcedure: z.string().trim().max(1500).optional(),
  verificationAndAppointment: z.string().trim().max(1000).optional(),
  trackingProcedure: z.string().trim().max(1000).optional(),
  applicableStates: z.array(z.string().trim()).optional(),
  lifeStages: z.array(z.string().trim()).optional(),
  tags: z.array(z.string().trim()).optional(),
  hasExpiry: z.boolean().optional(),
  typicalValidity: z.string().trim().max(160).optional(),
  verificationStatus: z
    .enum(['verified_source', 'partially_verified', 'requires_verification'])
    .default('partially_verified'),
  publishedStatus: z.enum(['published', 'draft']).default('published'),
  lastVerifiedAt: z.string().optional().nullable(),
});

export const adminGuideSchema = z.object({
  documentId: z.string().regex(/^[a-fA-F0-9]{24}$/),
  title: z.string().trim().min(3).max(200),
  introduction: z.string().trim().min(10).max(1500),
  steps: z
    .array(
      z.object({
        stepNumber: z.number().int().min(1),
        title: z.string().trim().min(2).max(160),
        instructions: z.string().trim().min(5).max(1500),
        mode: z.enum(['online', 'offline', 'both']).default('online'),
        importantNote: z.string().trim().max(500).optional(),
        requiredItems: z.array(z.string().trim()).optional(),
        estimatedTime: z.string().trim().max(80).optional(),
      }),
    )
    .min(1),
  offlineSteps: z.array(z.string().trim()).optional(),
  verificationDetails: z.string().trim().max(1500).optional(),
  trackingDetails: z.string().trim().max(1500).optional(),
  renewalDetails: z.string().trim().max(1500).optional(),
  officialLinks: z
    .array(
      z.object({
        label: z.string().trim().min(2).max(120),
        url: z.string().url(),
        description: z.string().trim().max(300).optional(),
        isPrimary: z.boolean().optional(),
      }),
    )
    .optional(),
  verificationNote: z.string().trim().max(500).optional(),
  publishedStatus: z.enum(['published', 'draft']).default('published'),
  lastVerifiedAt: z.string().optional().nullable(),
  changeSummary: z.string().trim().max(300).optional(),
});

// Helper to prevent regex DoS / injection on Mongo search filters
export const escapeRegex = (input: string): string =>
  input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
