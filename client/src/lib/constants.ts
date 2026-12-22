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

export const LANGUAGES = ['English', 'Hindi', 'Tamil', 'Telugu', 'Marathi', 'Bengali', 'Kannada', 'Gujarati', 'Malayalam'];

export const LIFE_STAGES = [
  { id: 'childhood', label: 'Childhood', description: 'Birth registration and foundational identity' },
  { id: 'education', label: 'Education', description: 'School marksheets and board records' },
  { id: 'turning_18', label: 'Turning 18', description: 'PAN, Voter ID, Learner’s Licence & banking KYC' },
  { id: 'higher_education', label: 'Higher Education', description: 'Degrees, scholarships, domicile & certificates' },
  { id: 'employment', label: 'Employment', description: 'Tax readiness, travel ID & onboarding records' },
  { id: 'marriage', label: 'Marriage', description: 'Marriage registration and household updates' },
  { id: 'family', label: 'Family', description: 'Ration cards and family civil records' },
  { id: 'property_ownership', label: 'Property Ownership', description: 'Residence records and ownership documentation' },
  { id: 'business_owner', label: 'Business / MSME', description: 'Udyam & GST compliance documents' },
  { id: 'retirement', label: 'Retirement', description: 'Welfare, household & pension readiness' },
];

export const AGE_GROUPS = [
  { id: '0_17', label: '0–17 Years · Birth, Childhood & School', shortLabel: '0–17 Years' },
  { id: '18_21', label: '18–21 Years · Turning 18 & Higher Education', shortLabel: '18–21 Years' },
  { id: '18_plus', label: '18+ Years · Travel & Household', shortLabel: '18+ Years' },
  { id: '21_plus', label: '21+ / Legal Age · Marriage & Family', shortLabel: 'Marriage & Family' },
  { id: 'business_18_plus', label: '18+ Years · Business & MSME', shortLabel: 'Business (18+)' },
];

export const EKATRA_EMAIL_DOMAIN = '@ekatra.com';

export function normalizeEkatraEmail(raw: string): string {
  const cleaned = raw.trim().toLowerCase().replace(/@ekatra\.com$/i, '');
  if (!cleaned) return '';
  return `${cleaned}@ekatra.com`;
}

export const CHECKLIST_LIFE_STAGES = LIFE_STAGES.filter((s) => s.id !== 'business_owner');

export const LIFE_EVENT_OPTIONS = [
  { id: 'starting_job', label: 'Starting a job' },
  { id: 'starting_business', label: 'Starting a business / MSME' },
  { id: 'international_travel', label: 'Planning international travel' },
  { id: 'studying_abroad', label: 'Studying abroad' },
  { id: 'scholarship', label: 'Applying for scholarships' },
  { id: 'government_welfare', label: 'Accessing welfare schemes' },
  { id: 'marriage', label: 'Getting married / recently married' },
  { id: 'relocation', label: 'Relocating to a new state' },
];

export const DRIVE_CATEGORIES = [
  'Identity Documents',
  'Educational Documents',
  'Financial Documents',
  'Government Certificates',
  'Employment Documents',
  'Personal Records',
  'Other Documents',
];

export const VAULT_CATEGORIES = DRIVE_CATEGORIES;

export const SUPPORTED_FILE_FORMATS = ['PDF', 'JPG', 'JPEG', 'PNG', 'DOC', 'DOCX', 'XLS', 'XLSX', 'TXT', 'CSV'];

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatDate(value?: string | Date): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function getVerificationMeta(status?: string) {
  switch (status) {
    case 'verified_source':
      return {
        label: 'Verified official source',
        className: 'bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE]',
      };
    case 'partially_verified':
      return {
        label: 'State rules vary',
        className: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
      };
    default:
      return {
        label: 'Verify on portal',
        className: 'bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]',
      };
  }
}

export function getVaultStatusMeta(status?: string) {
  switch (status) {
    case 'verified_authorised':
      return {
        label: 'Verified (authorised source)',
        className: 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]',
      };
    case 'verification_pending':
      return {
        label: 'Verification pending',
        className: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
      };
    case 'expired':
      return {
        label: 'Expired / Needs updating',
        className: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]',
      };
    case 'not_uploaded':
      return {
        label: 'Not uploaded',
        className: 'bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]',
      };
    default:
      return {
        label: 'Uploaded (self-provided)',
        className: 'bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE]',
      };
  }
}
