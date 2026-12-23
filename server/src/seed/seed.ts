import bcrypt from 'bcryptjs';
import { pathToFileURL } from 'url';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { DocumentCategory } from '../models/DocumentCategory.js';
import { GovernmentDocument } from '../models/GovernmentDocument.js';
import { ApplicationGuide } from '../models/ApplicationGuide.js';
import { User } from '../models/User.js';
import { UserChecklist } from '../models/UserChecklist.js';
import { Notification } from '../models/Notification.js';
import { syncRecommendationsForUser } from '../services/recommendationEngine.js';
import { CATEGORIES_SEED, DOCUMENTS_SEED } from './data.js';

export async function seedDatabase(options?: { quiet?: boolean }): Promise<void> {
  const log = (msg: string) => {
    if (!options?.quiet) console.log(msg);
  };

  // 1. Seed categories (idempotent upsert)
  const categoryIdMap = new Map<string, string>();
  for (const cat of CATEGORIES_SEED) {
    const saved = await DocumentCategory.findOneAndUpdate(
      { slug: cat.slug },
      { $set: cat },
      { upsert: true, new: true },
    );
    categoryIdMap.set(cat.slug, saved._id.toString());
  }
  log(`[SEED] Synced ${CATEGORIES_SEED.length} document categories.`);

  // 2. Seed admin & demo citizen accounts (idempotent)
  const adminPasswordHash = await bcrypt.hash(env.seedAdminPassword, 12);
  const adminUser = await User.findOneAndUpdate(
    { email: env.seedAdminEmail.toLowerCase() },
    {
      $setOnInsert: {
        fullName: 'EKATRA Administrator',
        email: env.seedAdminEmail.toLowerCase(),
        passwordHash: adminPasswordHash,
        state: 'Delhi (NCT)',
        preferredLanguage: 'English',
        role: 'admin',
        privacyConsentAt: new Date(),
        profile: {
          ageRange: '26_35',
          educationLevel: 'postgraduate',
          employmentStatus: 'salaried',
          lifeEvents: [],
        },
      },
    },
    { upsert: true, new: true },
  );

  log('[SEED] Synced admin account (0 pre-seeded citizen accounts).');

  // 3. Seed Government Documents & Application Guides (idempotent)
  const docIdBySlug = new Map<string, string>();
  const verifiedAt = new Date('2026-12-01');

  const AGE_METADATA: Record<string, { ageGroup: string; ageLabel: string; ageSortOrder: number }> = {
    'birth-certificate': { ageGroup: '0_17', ageLabel: 'At Birth (0+ years)', ageSortOrder: 1 },
    'aadhaar-card': { ageGroup: '0_17', ageLabel: 'Childhood & All Ages (0+)', ageSortOrder: 2 },
    '10th-marksheet': { ageGroup: '0_17', ageLabel: 'Age 15–16 (Class X)', ageSortOrder: 3 },
    '12th-marksheet': { ageGroup: '0_17', ageLabel: 'Age 17–18 (Class XII)', ageSortOrder: 4 },
    'transfer-certificate': { ageGroup: '0_17', ageLabel: 'School / College Transition', ageSortOrder: 5 },
    'income-certificate': { ageGroup: '0_17', ageLabel: 'School / Scholarship Age', ageSortOrder: 6 },
    'community-caste-certificate': { ageGroup: '0_17', ageLabel: 'Education & Welfare Age', ageSortOrder: 7 },
    'residence-domicile-certificate': { ageGroup: '0_17', ageLabel: 'Education & Residency', ageSortOrder: 8 },
    'pan-card': { ageGroup: '18_21', ageLabel: 'Turning 18 (18+ years)', ageSortOrder: 10 },
    'voter-id': { ageGroup: '18_21', ageLabel: 'Age 18+ years', ageSortOrder: 11 },
    'learners-licence': { ageGroup: '18_21', ageLabel: 'Age 16 (50cc) / 18+ years', ageSortOrder: 12 },
    'driving-licence': { ageGroup: '18_21', ageLabel: 'Age 18+ years', ageSortOrder: 13 },
    'degree-certificate': { ageGroup: '18_21', ageLabel: 'Age 21+ (Graduation)', ageSortOrder: 14 },
    passport: { ageGroup: '18_plus', ageLabel: 'All Ages (Adult 18+ renewal 10 yrs)', ageSortOrder: 20 },
    'ration-card': { ageGroup: '18_plus', ageLabel: 'Household / Family', ageSortOrder: 21 },
    'marriage-certificate': { ageGroup: '21_plus', ageLabel: 'Legal Marriage Age (18/21+)', ageSortOrder: 30 },
    'udyam-registration': { ageGroup: 'business_18_plus', ageLabel: 'Age 18+ (Entrepreneurs)', ageSortOrder: 40 },
    'gst-registration': { ageGroup: 'business_18_plus', ageLabel: 'Age 18+ (Businesses)', ageSortOrder: 41 },
  };

  for (const item of DOCUMENTS_SEED) {
    const categoryId = categoryIdMap.get(item.categorySlug);
    if (!categoryId) continue;
    const ageMeta = AGE_METADATA[item.slug] || { ageGroup: '18_plus', ageLabel: '18+ Years', ageSortOrder: 99 };

    const doc = await GovernmentDocument.findOneAndUpdate(
      { slug: item.slug },
      {
        $set: {
          slug: item.slug,
          name: item.name,
          shortName: item.shortName,
          categoryId,
          description: item.description,
          purpose: item.purpose,
          benefits: item.benefits,
          eligibility: item.eligibility,
          requiredDocuments: item.requiredDocuments,
          issuingAuthority: item.issuingAuthority,
          onlineAvailable: item.onlineAvailable,
          officialApplicationUrl: item.officialApplicationUrl,
          officialInformationUrl: item.officialInformationUrl,
          applicationSteps: item.steps.map((s) => ({
            stepNumber: s.stepNumber,
            title: s.title,
            description: s.instructions,
            mode: s.mode,
            tip: s.importantNote,
          })),
          offlineProcedure: item.offlineProcedure,
          verificationAndAppointment: item.verificationAndAppointment,
          trackingProcedure: item.trackingProcedure,
          fees: item.fees,
          processingTime: item.processingTime,
          renewalInformation: item.renewalInformation,
          applicableStates: item.applicableStates,
          ageGroup: ageMeta.ageGroup,
          ageLabel: ageMeta.ageLabel,
          ageSortOrder: ageMeta.ageSortOrder,
          lifeStages: item.lifeStages,
          tags: item.tags,
          faqs: item.faqs,
          hasExpiry: item.hasExpiry,
          typicalValidity: item.typicalValidity,
          verificationStatus: item.verificationStatus,
          lastVerifiedAt: verifiedAt,
          publishedStatus: 'published',
          updatedBy: adminUser._id,
        },
      },
      { upsert: true, new: true },
    );
    docIdBySlug.set(item.slug, doc._id.toString());

    await ApplicationGuide.findOneAndUpdate(
      { documentId: doc._id },
      {
        $set: {
          documentId: doc._id,
          title: `How to Apply for ${item.name}`,
          introduction: item.guideIntro,
          steps: item.steps,
          offlineSteps: item.offlineProcedure ? [item.offlineProcedure] : [],
          verificationDetails: item.verificationAndAppointment,
          trackingDetails: item.trackingProcedure,
          renewalDetails: item.renewalInformation,
          officialLinks: item.officialLinks,
          lastVerifiedAt: verifiedAt,
          publishedStatus: 'published',
          createdBy: adminUser._id,
        },
        $setOnInsert: {
          version: 1,
          changeHistory: [
            {
              summary: 'Initial verified guide seeded from authoritative public sources.',
              updatedBy: adminUser._id,
              updatedAt: verifiedAt,
            },
          ],
        },
      },
      { upsert: true, new: true },
    );
  }
  log(`[SEED] Synced ${DOCUMENTS_SEED.length} government documents and application guides.`);
}

// Run directly when executed via `npm run seed`
const isDirectRun =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  connectDatabase()
    .then(() => seedDatabase({ quiet: false }))
    .then(() => {
      console.log('[SEED] Complete.');
      return disconnectDatabase();
    })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[SEED] Failed:', err);
      process.exit(1);
    });
}
