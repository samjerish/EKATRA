import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ExternalLink,
  ListChecks,
  CheckSquare,
  AlertCircle,
} from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { Footer } from '../../components/layout/Footer';
import { Card, ProgressBar, Skeleton } from '../../components/ui/Primitives';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api, getApiErrorMessage } from '../../lib/api';
import { ApplicationGuide, GovernmentDocument } from '../../types';
import { formatDate } from '../../lib/constants';

export function ApplicationGuidePage() {
  const { documentId } = useParams<{ documentId: string }>();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [checkedDocs, setCheckedDocs] = useState<number[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const { data: guide, isLoading, isError } = useQuery<ApplicationGuide>({
    queryKey: ['application-guide', documentId],
    queryFn: async () => (await api.get(`/guides/${documentId}`)).data.data,
    enabled: Boolean(documentId),
  });

  const doc = guide && typeof guide.documentId === 'object' ? (guide.documentId as GovernmentDocument) : null;
  const steps = guide?.steps || [];
  const primaryLink = guide?.officialLinks?.find((l) => l.isPrimary) || guide?.officialLinks?.[0];
  const progressPct = steps.length > 0 ? Math.round((completedSteps.length / steps.length) * 100) : 0;

  const markChecklistMutation = useMutation({
    mutationFn: async () => {
      if (!doc) return;
      await api.post('/checklist', {
        documentId: doc._id,
        lifeStage: doc.lifeStages?.[0] || 'turning_18',
        status: 'in_progress',
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['checklist-all'] });
      qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
      toast({ title: 'Added to My Checklist', description: `${doc?.name} marked as in progress.` });
    },
    onError: (err) => {
      toast({ title: 'Already tracked', description: getApiErrorMessage(err), variant: 'info' });
    },
  });

  const toggleStep = (num: number) => {
    setCompletedSteps((prev) => (prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num]));
  };

  const toggleDoc = (idx: number) => {
    setCheckedDocs((prev) => (prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]));
  };

  const inner = isLoading ? (
    <div className="mx-auto max-w-4xl space-y-5">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-36 w-full" />
      <Skeleton className="h-80 w-full" />
    </div>
  ) : isError || !guide ? (
    <Card className="mx-auto max-w-2xl p-10 text-center">
      <p className="text-base font-semibold text-[#0A0A0A]">Application guide not found</p>
      <p className="mt-1 text-sm text-[#52525B]">Please pick a document from the directory.</p>
      <Link to="/documents" className="mt-4 inline-block">
        <Button variant="outline">Back to Government Documents</Button>
      </Link>
    </Card>
  ) : (
    <div className="mx-auto max-w-4xl space-y-6 pb-8">
      {/* Back link */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <Link
          to="/documents"
          className="inline-flex items-center gap-1.5 font-medium text-[#1D4ED8] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Government Documents
        </Link>
        {guide.lastVerifiedAt && (
          <span className="text-xs text-[#6B7280]">
            Last checked {formatDate(guide.lastVerifiedAt)}
          </span>
        )}
      </div>

      {/* Header Card */}
      <Card className="border-[#E5E7EB] p-4 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-2xl">
            {doc?.ageLabel && (
              <p className="text-xs font-semibold text-[#1D4ED8]">{doc.ageLabel}</p>
            )}
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0A0A0A] sm:text-3xl">
              {guide.title}
            </h1>
            <p className="mt-2.5 text-[15px] leading-relaxed text-[#4B5563]">
              {guide.introduction}
            </p>
            {doc?.issuingAuthority && (
              <p className="mt-3 text-xs text-[#6B7280]">
                Official authority: <span className="font-medium text-[#0A0A0A]">{doc.issuingAuthority}</span>
              </p>
            )}
          </div>

          <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:min-w-[200px]">
            {primaryLink && (
              <a href={primaryLink.url} target="_blank" rel="noopener noreferrer" className="w-full">
                <Button variant="blue" size="lg" className="w-full">
                  Apply on Official Site
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </a>
            )}
            {doc && (
              <Link to={`/whats-needed/${doc.slug}`} className="w-full">
                <Button variant="outline" size="md" className="w-full">
                  <ListChecks className="h-4 w-4 text-[#1D4ED8]" />
                  Check What's Needed
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Simple Key Facts Row */}
        {doc && (
          <div className="mt-6 grid gap-4 border-t border-[#E5E7EB] pt-5 sm:grid-cols-3">
            <div>
              <p className="text-[11px] font-semibold tracking-wide text-[#6B7280] uppercase">Fee</p>
              <p className="mt-1 text-[13px] leading-snug text-[#0A0A0A]">{doc.fees}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold tracking-wide text-[#6B7280] uppercase">
                Processing Time
              </p>
              <p className="mt-1 text-[13px] leading-snug text-[#0A0A0A]">
                {doc.processingTime || 'Varies by state / office'}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold tracking-wide text-[#6B7280] uppercase">
                Validity
              </p>
              <p className="mt-1 text-[13px] leading-snug text-[#0A0A0A]">
                {doc.typicalValidity || 'Check issued document'}
              </p>
            </div>
          </div>
        )}
      </Card>

      {/* What You Need Before You Start */}
      {doc && (
        <Card className="border-[#E5E7EB] p-4 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[#0A0A0A]">
                What you need before starting
              </h2>
              <p className="mt-0.5 text-sm text-[#52525B]">
                Tick off each item you already have handy.
              </p>
            </div>
            <Link
              to={`/whats-needed/${doc.slug}`}
              className="text-sm font-medium text-[#1D4ED8] hover:underline"
            >
              Match with My Drive →
            </Link>
          </div>

          <ul className="mt-5 divide-y divide-[#F3F4F6] rounded-md border border-[#E5E7EB] bg-white">
            {doc.requiredDocuments.map((item, idx) => {
              const checked = checkedDocs.includes(idx);
              return (
                <li key={item}>
                  <button
                    type="button"
                    onClick={() => toggleDoc(idx)}
                    className="flex w-full cursor-pointer items-center gap-3.5 px-4 py-3 text-left transition-colors hover:bg-[#F9FAFB]"
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                        checked
                          ? 'border-[#059669] bg-[#059669] text-white'
                          : 'border-[#9CA3AF] bg-white text-transparent'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </span>
                    <span className="text-sm text-[#0A0A0A]">{item}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          {doc.eligibility.length > 0 && (
            <div className="mt-5 border-t border-[#E5E7EB] pt-4">
              <p className="text-xs font-semibold tracking-wide text-[#52525B] uppercase">
                Who can apply
              </p>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-[#374151]">
                {doc.eligibility.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      )}

      {/* Neat Vertical Numbered Step-by-Step Guide (all steps visible at a glance!) */}
      <Card className="border-[#E5E7EB] p-4 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#0A0A0A]">How to apply, step by step</h2>
            <p className="mt-0.5 text-sm text-[#52525B]">
              Click any step number as you finish it to track your progress.
            </p>
          </div>
          <span className="text-sm font-semibold tabular-nums text-[#1D4ED8]">
            {completedSteps.length} of {steps.length} done
          </span>
        </div>

        <ProgressBar value={progressPct} className="mt-4" />

        <ol className="mt-6 space-y-5">
          {steps.map((step, idx) => {
            const done = completedSteps.includes(step.stepNumber);
            const isLast = idx === steps.length - 1;
            return (
              <li key={step.stepNumber} className="relative flex gap-4">
                {/* Connecting vertical line */}
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className={`absolute top-9 bottom-[-20px] left-[15px] w-[2px] ${
                      done ? 'bg-[#059669]/40' : 'bg-[#E5E7EB]'
                    }`}
                  />
                )}

                {/* Clickable Step Circle */}
                <button
                  type="button"
                  onClick={() => toggleStep(step.stepNumber)}
                  aria-label={done ? `Unmark step ${step.stepNumber}` : `Mark step ${step.stepNumber} done`}
                  className={`relative z-10 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border text-sm font-bold transition-colors ${
                    done
                      ? 'border-[#059669] bg-[#059669] text-white'
                      : 'border-[#1D4ED8] bg-white text-[#1D4ED8] hover:bg-[#EFF6FF]'
                  }`}
                >
                  {done ? <Check className="h-4 w-4 stroke-[3]" /> : step.stepNumber}
                </button>

                {/* Step Content */}
                <div className="min-w-0 flex-1 pb-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[15px] font-semibold text-[#0A0A0A]">{step.title}</h3>
                    <span className="rounded border border-[#E5E7EB] bg-[#F9FAFB] px-2 py-0.5 text-[11px] font-medium capitalize text-[#4B5563]">
                      {step.mode === 'offline' ? 'In person' : step.mode}
                    </span>
                    {step.estimatedTime && (
                      <span className="text-xs text-[#6B7280]">· {step.estimatedTime}</span>
                    )}
                  </div>

                  <p className="mt-1.5 text-sm leading-relaxed text-[#374151]">
                    {step.instructions}
                  </p>

                  {step.requiredItems && step.requiredItems.length > 0 && (
                    <p className="mt-2 text-xs text-[#4B5563]">
                      <strong className="text-[#0A0A0A]">Keep ready:</strong>{' '}
                      {step.requiredItems.join(', ')}
                    </p>
                  )}

                  {step.importantNote && (
                    <div className="mt-2.5 flex items-start gap-2 rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-xs leading-relaxed text-[#92400E]">
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{step.importantNote}</span>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </Card>

      {/* After You Apply — Simple Clean Rows */}
      <Card className="divide-y divide-[#E5E7EB] border-[#E5E7EB]">
        <div className="px-6 py-4">
          <h2 className="text-lg font-semibold text-[#0A0A0A]">Good to know after applying</h2>
        </div>

        {(guide.offlineSteps?.[0] || doc?.offlineProcedure) && (
          <div className="grid gap-1 px-6 py-4 sm:grid-cols-4 sm:gap-4">
            <dt className="text-sm font-semibold text-[#0A0A0A]">Offline Option</dt>
            <dd className="text-sm leading-relaxed text-[#4B5563] sm:col-span-3">
              {guide.offlineSteps?.[0] || doc?.offlineProcedure}
            </dd>
          </div>
        )}

        {guide.verificationDetails && (
          <div className="grid gap-1 px-6 py-4 sm:grid-cols-4 sm:gap-4">
            <dt className="text-sm font-semibold text-[#0A0A0A]">Appointment &amp; Verification</dt>
            <dd className="text-sm leading-relaxed text-[#4B5563] sm:col-span-3">
              {guide.verificationDetails}
            </dd>
          </div>
        )}

        {guide.trackingDetails && (
          <div className="grid gap-1 px-6 py-4 sm:grid-cols-4 sm:gap-4">
            <dt className="text-sm font-semibold text-[#0A0A0A]">How to Track</dt>
            <dd className="text-sm leading-relaxed text-[#4B5563] sm:col-span-3">
              {guide.trackingDetails}
            </dd>
          </div>
        )}

        {guide.renewalDetails && (
          <div className="grid gap-1 px-6 py-4 sm:grid-cols-4 sm:gap-4">
            <dt className="text-sm font-semibold text-[#0A0A0A]">Renewal / Changes</dt>
            <dd className="text-sm leading-relaxed text-[#4B5563] sm:col-span-3">
              {guide.renewalDetails}
            </dd>
          </div>
        )}
      </Card>

      {/* Common Questions (Accordion) */}
      {doc?.faqs && doc.faqs.length > 0 && (
        <Card className="overflow-hidden border-[#E5E7EB]">
          <div className="border-b border-[#E5E7EB] px-6 py-4">
            <h2 className="text-lg font-semibold text-[#0A0A0A]">Common questions</h2>
          </div>
          <div className="divide-y divide-[#E5E7EB]">
            {doc.faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.question}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full cursor-pointer items-center justify-between px-6 py-4 text-left text-sm font-semibold text-[#0A0A0A] hover:bg-[#F9FAFB]"
                  >
                    {faq.question}
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#6B7280] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="px-6 pb-4 text-sm leading-relaxed text-[#4B5563]">{faq.answer}</p>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Official Links & Action Bar */}
      <Card className="border-[#E5E7EB] bg-[#F9FAFB] p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-semibold text-[#0A0A0A]">Ready to apply?</h3>
            <p className="mt-0.5 text-xs text-[#52525B]">
              EKATRA is an independent guide. Always confirm final fees and forms on the official .gov.in website.
            </p>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            {isAuthenticated && doc && (
              <Button
                variant="outline"
                className="w-full sm:w-auto"
                loading={markChecklistMutation.isPending}
                onClick={() => markChecklistMutation.mutate()}
              >
                <CheckSquare className="h-4 w-4" />
                Track in My Checklist
              </Button>
            )}
            {primaryLink && (
              <a href={primaryLink.url} target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto">
                <Button variant="blue" className="w-full sm:w-auto">
                  Open {primaryLink.label}
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </a>
            )}
          </div>
        </div>
      </Card>
    </div>
  );

  if (isAuthenticated) {
    return (
      <AppShell
        title={doc ? `How to Apply — ${doc.name}` : 'How to Apply'}
        subtitle="Clear requirements and step-by-step official instructions"
      >
        {inner}
      </AppShell>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      <PublicNavbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{inner}</main>
      <Footer />
    </div>
  );
}
