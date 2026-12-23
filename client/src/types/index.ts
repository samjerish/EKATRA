export type UserRole = 'citizen' | 'admin';

export interface UserProfile {
  ageRange?: 'under_18' | '18_25' | '26_35' | '36_50' | '51_60' | 'above_60';
  educationLevel?: 'school' | 'high_school' | 'undergraduate' | 'postgraduate' | 'other';
  employmentStatus?: 'student' | 'salaried' | 'self_employed' | 'business_owner' | 'homemaker' | 'retired' | 'seeking';
  lifeEvents?: string[];
  interestedCategories?: string[];
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  age?: number;
  state: string;
  preferredLanguage: string;
  role: UserRole;
  profile: UserProfile;
  privacyConsentAt: string;
  emailNotificationsEnabled: boolean;
  reminderDaysBeforeExpiry: number;
  mfaEnabled?: boolean;
  avatarUrl?: string;
  createdAt: string;
}

export interface DocumentCategory {
  _id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  sortOrder: number;
  documentCount?: number;
}

export type VerificationLabel = 'verified_source' | 'partially_verified' | 'requires_verification';

export interface GovernmentDocument {
  _id: string;
  slug: string;
  name: string;
  shortName?: string;
  categoryId: DocumentCategory | string;
  description: string;
  purpose: string;
  benefits: string[];
  eligibility: string[];
  requiredDocuments: string[];
  issuingAuthority: string;
  onlineAvailable: boolean;
  officialApplicationUrl?: string;
  officialInformationUrl?: string;
  applicationSteps: Array<{
    stepNumber: number;
    title: string;
    description: string;
    mode: 'online' | 'offline' | 'both';
    tip?: string;
  }>;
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
  lastVerifiedAt?: string;
  publishedStatus: 'published' | 'draft';
  guideSummary?: {
    id: string;
    title: string;
    stepCount: number;
    lastVerifiedAt?: string;
  } | null;
}

export interface GuideStep {
  stepNumber: number;
  title: string;
  instructions: string;
  mode: 'online' | 'offline' | 'both';
  importantNote?: string;
  requiredItems?: string[];
  estimatedTime?: string;
}

export interface ApplicationGuide {
  _id: string;
  documentId: GovernmentDocument | string;
  title: string;
  introduction: string;
  steps: GuideStep[];
  offlineSteps?: string[];
  verificationDetails?: string;
  trackingDetails?: string;
  renewalDetails?: string;
  officialLinks: Array<{
    label: string;
    url: string;
    description?: string;
    isPrimary?: boolean;
  }>;
  verificationNote: string;
  lastVerifiedAt?: string;
  publishedStatus: 'published' | 'draft';
  version: number;
  changeHistory?: Array<{
    summary: string;
    updatedAt: string;
  }>;
}

export type ChecklistStatus = 'completed' | 'pending' | 'in_progress' | 'not_applicable';

export interface ChecklistItem {
  _id: string;
  documentId?: GovernmentDocument;
  isCustom: boolean;
  customTitle?: string;
  customCategory?: string;
  lifeStage: string;
  status: ChecklistStatus;
  completionDate?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type VaultStatus =
  | 'not_uploaded'
  | 'uploaded'
  | 'verification_pending'
  | 'verified_authorised'
  | 'expired';

export interface DriveFolder {
  _id: string;
  name: string;
  parentId?: string | null;
  category: string;
  createdAt: string;
  updatedAt: string;
}

export interface StorageStats {
  usedBytes: number;
  quotaBytes: number;
  fileCount: number;
  folderCount: number;
  usedPercentage: number;
}

export interface VerificationReport {
  status: 'passed_integrity_check' | 'rejected';
  score: number;
  checks: Array<{ id: string; label: string; passed: boolean; detail: string }>;
  checkedAt: string;
  disclaimer: string;
}

export interface VaultDocument {
  _id: string;
  documentId?: { _id: string; name: string; slug: string; officialApplicationUrl?: string } | string;
  folderId?: string | null;
  title: string;
  description: string;
  category: string;
  issuingAuthority: string;
  originalFilename: string;
  mimeType: string;
  fileExtension: string;
  fileSize: number;
  issueDate?: string;
  expiryDate?: string;
  verificationStatus: VaultStatus;
  verificationReport?: VerificationReport;
  versionNumber: number;
  previousVersions: Array<{
    versionNumber: number;
    originalFilename: string;
    mimeType: string;
    fileSize: number;
    uploadedAt: string;
    note?: string;
  }>;
  uploadedAt: string;
  createdAt: string;
}

export interface Recommendation {
  _id: string;
  documentId: GovernmentDocument;
  reason: string;
  matchedRule: string;
  priority: 'high' | 'medium' | 'low';
  status: 'active' | 'added_to_checklist' | 'dismissed';
  source: 'rule_engine' | 'ai_engine';
}

export interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  notificationType:
    | 'expiry_reminder'
    | 'renewal_reminder'
    | 'checklist_reminder'
    | 'follow_up'
    | 'custom'
    | 'system';
  relatedDocumentId?: { _id: string; name: string; slug: string };
  scheduledAt: string;
  readAt?: string;
  createdAt: string;
}

export interface DashboardSummary {
  stats: {
    totalRequired: number;
    completed: number;
    pending: number;
    expiringSoon: number;
    expired: number;
    vaultCount: number;
    completionPercentage: number;
    unreadNotificationsCount: number;
  };
  recentDocuments: VaultDocument[];
  expiringDocuments: VaultDocument[];
  recommendations: Recommendation[];
  upcomingReminders: NotificationItem[];
}

export interface RequirementItemResult {
  key: string;
  label: string;
  description?: string;
  mandatory: boolean;
  acceptedAlternatives?: string[];
  acceptedFormats: string[];
  categoryHint: string;
  status: 'available' | 'missing' | 'needs_updating' | 'optional';
  matchSource: 'selected' | 'suggested' | 'none';
  matchedFile: {
    _id: string;
    title: string;
    originalFilename: string;
    category: string;
    fileExtension: string;
    fileSize: number;
    expiryDate?: string;
    verificationNote: string;
  } | null;
}

export interface RequirementsCheckResponse {
  document: {
    _id: string;
    name: string;
    slug: string;
    description: string;
    eligibility: string[];
    fees: string;
    issuingAuthority: string;
    officialApplicationUrl?: string;
    officialInformationUrl?: string;
    requirementsSourceLabel?: string;
    requirementsSourceUrl?: string;
    processingTime?: string;
    verificationStatus: VerificationLabel;
    lastVerifiedAt?: string | null;
    requirementsUpdatedAt?: string | null;
  };
  summary: {
    mandatoryTotal: number;
    mandatoryAvailable: number;
    needsUpdatingCount: number;
    missingCount: number;
    readinessPercentage: number;
  };
  requirements: RequirementItemResult[];
  driveFiles: Array<{
    _id: string;
    title: string;
    originalFilename: string;
    category: string;
    fileExtension: string;
    fileSize: number;
    expiryDate?: string;
  }>;
}
