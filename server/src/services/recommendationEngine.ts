import { IUser } from '../models/User.js';
import { GovernmentDocument, IGovernmentDocument } from '../models/GovernmentDocument.js';
import { UserChecklist } from '../models/UserChecklist.js';
import { UserRecommendation } from '../models/UserRecommendation.js';

export interface RecommendationCandidate {
  slug: string;
  reason: string;
  matchedRule: string;
  priority: 'high' | 'medium' | 'low';
}

/**
 * Rule-based Recommendation Engine.
 * Designed behind an async provider interface so an AI FastAPI service can be plugged in later
 * without changing controllers or frontend contracts.
 */
export function evaluateRulesForUser(user: IUser): RecommendationCandidate[] {
  const candidates: RecommendationCandidate[] = [];
  const age = user.profile?.ageRange || '18_25';
  const employment = user.profile?.employmentStatus || 'student';
  const education = user.profile?.educationLevel || 'undergraduate';
  const lifeEvents = new Set((user.profile?.lifeEvents || []).map((e) => e.toLowerCase()));

  // Universal baseline documents
  candidates.push({
    slug: 'aadhaar-card',
    reason: 'Core foundational identity document widely requested across government and banking services.',
    matchedRule: 'core_identity_baseline',
    priority: 'high',
  });
  candidates.push({
    slug: 'birth-certificate',
    reason: 'Primary proof of birth date and civil registration required for passports, education, and legal records.',
    matchedRule: 'core_civil_registration',
    priority: 'medium',
  });

  // Turning 18 / Adult citizens
  if (age !== 'under_18') {
    candidates.push({
      slug: 'pan-card',
      reason: 'Essential for opening full bank accounts, financial investments, and income tax filing in India.',
      matchedRule: 'adult_financial_readiness',
      priority: 'high',
    });
    candidates.push({
      slug: 'voter-id',
      reason: 'Eligible citizens aged 18+ can enrol on the electoral roll via ECI Form 6 free of cost.',
      matchedRule: 'adult_electoral_eligibility',
      priority: 'high',
    });
    candidates.push({
      slug: 'learners-licence',
      reason: 'If you plan to drive a motor vehicle, applying for a Learner’s Licence is the first statutory step.',
      matchedRule: 'adult_mobility_option',
      priority: 'medium',
    });
  }

  // Education / students
  if (['high_school', 'undergraduate', 'postgraduate'].includes(education) || employment === 'student') {
    candidates.push({
      slug: '10th-marksheet',
      reason: 'Frequently used as supporting proof of date of birth and foundational academic qualification.',
      matchedRule: 'education_records',
      priority: 'high',
    });
    candidates.push({
      slug: '12th-marksheet',
      reason: 'Required for higher education admissions, scholarships, and several government recruitment forms.',
      matchedRule: 'education_records',
      priority: 'medium',
    });
  }

  if (['undergraduate', 'postgraduate'].includes(education)) {
    candidates.push({
      slug: 'degree-certificate',
      reason: 'Verifies graduation credentials for formal employment, higher studies, and professional licensing.',
      matchedRule: 'higher_education_records',
      priority: 'medium',
    });
  }

  // Employment
  if (['salaried', 'self_employed', 'seeking'].includes(employment) || lifeEvents.has('starting_job')) {
    candidates.push({
      slug: 'passport',
      reason: 'Helpful for international travel, overseas opportunities, and widely accepted address/identity verification.',
      matchedRule: 'employment_readiness',
      priority: 'medium',
    });
    candidates.push({
      slug: 'driving-licence',
      reason: 'Useful for daily commuting and accepted as secondary photo identification across India.',
      matchedRule: 'employment_mobility',
      priority: 'low',
    });
    candidates.push({
      slug: 'transfer-certificate',
      reason: 'Keep your latest institution transfer/leaving certificate ready for onboarding or future study.',
      matchedRule: 'employment_onboarding',
      priority: 'low',
    });
  }

  // Business owners / entrepreneurs
  if (employment === 'business_owner' || lifeEvents.has('starting_business')) {
    candidates.push({
      slug: 'udyam-registration',
      reason: 'Free official MSME classification enabling access to priority credit and government tenders where applicable.',
      matchedRule: 'entrepreneur_msme',
      priority: 'high',
    });
    candidates.push({
      slug: 'gst-registration',
      reason: 'Required when your business exceeds statutory turnover thresholds or conducts interstate taxable supplies.',
      matchedRule: 'entrepreneur_tax_compliance',
      priority: 'high',
    });
  }

  // Life events
  if (lifeEvents.has('marriage') || lifeEvents.has('married')) {
    candidates.push({
      slug: 'marriage-certificate',
      reason: 'Legal proof of marriage often required for passport updates, joint accounts, and nominee claims.',
      matchedRule: 'life_event_marriage',
      priority: 'high',
    });
  }

  if (lifeEvents.has('international_travel') || lifeEvents.has('studying_abroad')) {
    candidates.push({
      slug: 'passport',
      reason: 'Mandatory travel document for international departure, visas, and consular assistance.',
      matchedRule: 'life_event_travel',
      priority: 'high',
    });
  }

  if (lifeEvents.has('scholarship') || lifeEvents.has('government_welfare')) {
    candidates.push({
      slug: 'income-certificate',
      reason: 'Often required to establish eligibility for income-based scholarships and state welfare schemes.',
      matchedRule: 'life_event_welfare',
      priority: 'high',
    });
    candidates.push({
      slug: 'residence-domicile-certificate',
      reason: 'Verifies state residency for state-quota education seats, jobs, and welfare programmes.',
      matchedRule: 'life_event_welfare',
      priority: 'medium',
    });
    candidates.push({
      slug: 'community-caste-certificate',
      reason: 'Applicable if claiming reservation-based education, recruitment, or welfare benefits under state rules.',
      matchedRule: 'life_event_welfare',
      priority: 'medium',
    });
  }

  if (lifeEvents.has('relocation') || age === 'above_60' || employment === 'retired') {
    candidates.push({
      slug: 'ration-card',
      reason: 'Used by eligible households for Public Distribution System food entitlements and address verification.',
      matchedRule: 'household_support',
      priority: 'medium',
    });
  }

  // Deduplicate keeping highest priority
  const priorityWeight = { high: 3, medium: 2, low: 1 };
  const map = new Map<string, RecommendationCandidate>();
  for (const item of candidates) {
    const existing = map.get(item.slug);
    if (!existing || priorityWeight[item.priority] > priorityWeight[existing.priority]) {
      map.set(item.slug, item);
    }
  }

  return Array.from(map.values());
}

export async function syncRecommendationsForUser(user: IUser) {
  const candidates = evaluateRulesForUser(user);
  const slugs = candidates.map((c) => c.slug);

  const docs = await GovernmentDocument.find({
    slug: { $in: slugs },
    publishedStatus: 'published',
  }).select('_id slug');

  const docBySlug = new Map<string, IGovernmentDocument>();
  for (const doc of docs) {
    docBySlug.set(doc.slug, doc);
  }

  const checklistItems = await UserChecklist.find({
    userId: user._id,
    documentId: { $exists: true },
  }).select('documentId status');

  const checklistMap = new Map<string, string>();
  for (const item of checklistItems) {
    if (item.documentId) {
      checklistMap.set(item.documentId.toString(), item.status);
    }
  }

  for (const candidate of candidates) {
    const doc = docBySlug.get(candidate.slug);
    if (!doc) continue;

    const existingRec = await UserRecommendation.findOne({
      userId: user._id,
      documentId: doc._id,
    });

    const checklistStatus = checklistMap.get(doc._id.toString());
    if (existingRec) {
      // Preserve dismissed status, refresh text/priority if still active
      if (existingRec.status !== 'dismissed') {
        existingRec.reason = candidate.reason;
        existingRec.matchedRule = candidate.matchedRule;
        existingRec.priority = candidate.priority;
        if (checklistStatus) {
          existingRec.status = 'added_to_checklist';
        }
        await existingRec.save();
      }
    } else {
      await UserRecommendation.create({
        userId: user._id,
        documentId: doc._id,
        reason: candidate.reason,
        matchedRule: candidate.matchedRule,
        priority: candidate.priority,
        status: checklistStatus ? 'added_to_checklist' : 'active',
        source: 'rule_engine',
      });
    }
  }

  return UserRecommendation.find({
    userId: user._id,
    status: { $ne: 'dismissed' },
  })
    .populate({
      path: 'documentId',
      populate: { path: 'categoryId', select: 'name slug icon' },
    })
    .sort({ priority: 1, createdAt: -1 });
}
