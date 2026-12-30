import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ExternalLink,
  CheckSquare,
  AlertCircle,
} from 'lucide-react';
import { AppShell, InstitutionalHeader } from '../../components/layout/AppShell';
import { ProgressBar, Skeleton } from '../../components/ui/Primitives';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api, getApiErrorMessage, isStaticPreviewWithoutApi } from '../../lib/api';
import { findStaticGuide } from '../../data/staticCatalog';
import { ApplicationGuide, GovernmentDocument } from '../../types';
import { formatDate } from '../../lib/constants';

export function ApplicationGuidePage() {
  const { documentId } = useParams<{ documentId: string }>();
  const [searchParams] = useSearchParams();
  const viewMode = searchParams.get('view'); // 'procedure' | 'guide' | 'easy-apply' | null
  const showEasyApply = viewMode === 'easy-apply';
  const showProcedure = !showEasyApply && viewMode !== 'guide';
  const showGuideInfo = !showEasyApply && viewMode !== 'procedure';
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const { data: guide, isLoading, isError } = useQuery<ApplicationGuide>({
    queryKey: ['application-guide', documentId],
    queryFn: async () => {
      if (isStaticPreviewWithoutApi()) {
        const found = findStaticGuide(documentId);
        if (!found) throw new Error('Not found');
        return found;
      }
      try {
        return (await api.get(`/guides/${documentId}`)).data.data;
      } catch (err) {
        const fallback = findStaticGuide(documentId);
        if (fallback) return fallback;
        throw err;
      }
    },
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

  const inner = isLoading ? (
    <div className="mx-auto max-w-4xl space-y-4">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-36 w-full" />
      <Skeleton className="h-80 w-full" />
    </div>
  ) : isError || !guide ? (
    <div className="mx-auto max-w-2xl rounded border border-[#E8EDF2] bg-white p-8 text-center">
      <p className="text-base font-semibold text-[#12345A]">Application procedure not found</p>
      <p className="mt-1 text-sm text-[#64748B]">Please choose a document from the directory.</p>
      <Link to="/documents" className="mt-4 inline-block">
        <Button variant="outline">Back to Government Documents</Button>
      </Link>
    </div>
  ) : (
    <div className="mx-auto max-w-4xl space-y-6 pb-8">
      {/* Breadcrumb & Verification Date */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <Link
          to={documentId ? `/documents?doc=${encodeURIComponent(documentId)}` : '/documents'}
          className="inline-flex items-center gap-1.5 font-semibold text-[#174A7E] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Options
        </Link>
        {guide.lastVerifiedAt && (
          <span className="text-[#64748B]">Last verified: {formatDate(guide.lastVerifiedAt)}</span>
        )}
      </div>

      {/* Easy Apply, Proper Pricing & Time Delay View */}
      {showEasyApply && (
        <div className="space-y-5">
          <section className="rounded border border-[#E8EDF2] bg-white p-5 sm:p-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#174A7E]">
              01 · Easier Way to Apply
            </p>
            <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="max-w-2xl space-y-2">
                <h2 className="text-xl font-bold text-[#12345A] sm:text-2xl">
                  {doc?.name || guide.title} — Quick Apply Summary
                </h2>
                <p className="text-sm leading-relaxed text-[#273444]">
                  {doc?.onlineAvailable
                    ? 'Fastest route: Apply online through the official government portal after keeping scanned copies of your supporting documents ready. Complete verification or biometrics only if prompted.'
                    : 'This service is handled primarily through local state/municipal offices or authorized facilitation centres. Carry original documents along with photocopies to avoid repeat visits.'}
                </p>
                {doc?.offlineProcedure && (
                  <p className="text-xs leading-relaxed text-[#64748B]">
                    <strong className="text-[#12345A]">In-person option:</strong>{' '}
                    {doc.offlineProcedure}
                  </p>
                )}
              </div>
              {primaryLink && (
                <a
                  href={primaryLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0"
                >
                  <Button variant="primary" size="md" className="w-full sm:w-auto">
                    Apply on Official Portal <ExternalLink className="h-3.5 w-3.5" />
                  </Button>
                </a>
              )}
            </div>
          </section>

          <section className="rounded border border-[#E8EDF2] bg-white p-5 sm:p-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#174A7E]">
              02 · Proper Pricing &amp; Official Fees
            </p>
            <h2 className="mt-1 text-base font-bold text-[#12345A]">Published Government Fees</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#273444]">
              {doc?.fees || 'Check the official government portal for current published fees.'}
            </p>
            <p className="mt-2 text-xs text-[#64748B]">
              Pay fees only on the official .gov.in portal or authorized government counter and keep
              the acknowledgement receipt.
            </p>
          </section>

          <section className="rounded border border-[#E8EDF2] bg-white p-5 sm:p-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#174A7E]">
              03 · Processing Time &amp; Expected Delays
            </p>
            <h2 className="mt-1 text-base font-bold text-[#12345A]">
              Timeline &amp; Where Delays Occur
            </h2>
            <div className="mt-3 grid gap-4 border-b border-[#E8EDF2] pb-4 text-sm sm:grid-cols-2">
              <div className="rounded border border-[#E8EDF2] bg-[#F8FAFC] p-3.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                  Typical Processing Time
                </p>
                <p className="mt-1 font-semibold text-[#12345A]">
                  {doc?.processingTime || 'Varies by issuing authority'}
                </p>
              </div>
              <div className="rounded border border-[#E8EDF2] bg-[#F8FAFC] p-3.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                  Document Validity
                </p>
                <p className="mt-1 font-semibold text-[#12345A]">
                  {doc?.typicalValidity || 'Refer to issued document'}
                </p>
              </div>
            </div>

            {guide.verificationDetails && (
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                  Verification &amp; Delay Factors
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#273444]">
                  {guide.verificationDetails}
                </p>
              </div>
            )}

            {steps.some((s) => s.estimatedTime) && (
              <div className="mt-4 border-t border-[#E8EDF2] pt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                  Estimated Time by Stage
                </p>
                <ul className="mt-2 divide-y divide-[#E8EDF2] text-xs">
                  {steps
                    .filter((s) => s.estimatedTime)
                    .map((s) => (
                      <li key={s.stepNumber} className="flex items-center justify-between py-2">
                        <span className="font-medium text-[#12345A]">
                          Step {String(s.stepNumber).padStart(2, '0')} · {s.title}
                        </span>
                        <span className="text-[#64748B]">{s.estimatedTime}</span>
                      </li>
                    ))}
                </ul>
              </div>
            )}
          </section>
        </div>
      )}

      {/* 1. What's Needed to Apply (at the beginning of Procedure) */}
      {showProcedure && doc && doc.requiredDocuments.length > 0 && (
        <section className="rounded border border-[#E8EDF2] bg-white p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#174A7E]">
                01 · What&apos;s Needed to Apply
              </p>
              <h2 className="mt-1 text-base font-bold text-[#12345A]">
                {doc.name} — Required Supporting Documents
              </h2>
            </div>
            <Link
              to={`/whats-needed/${doc.slug}`}
              className="text-xs font-semibold text-[#174A7E] hover:underline"
            >
              Compare with My Drive →
            </Link>
          </div>
          <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {doc.requiredDocuments.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 rounded border border-[#E8EDF2] bg-[#F8FAFC] px-3 py-2 text-xs text-[#273444]"
              >
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#174A7E]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 2. Procedure Overview (shown in Procedure view) */}
      {showProcedure && (
        <section className="rounded border border-[#E8EDF2] bg-white p-5 sm:p-7">
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#174A7E]">
            02 · Procedure Overview
          </p>
          <div className="mt-2 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-xl font-bold text-[#12345A] sm:text-2xl">{guide.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#273444]">{guide.introduction}</p>
            </div>

            {primaryLink && (
              <div className="flex w-full shrink-0 flex-col gap-2 sm:w-52">
                <a href={primaryLink.url} target="_blank" rel="noopener noreferrer" className="w-full">
                  <Button variant="primary" size="md" className="w-full">
                    Official Portal <ExternalLink className="h-3.5 w-3.5" />
                  </Button>
                </a>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 2. Step-by-Step Application Procedure */}
      {showProcedure && (
      <section className="rounded border border-[#E8EDF2] bg-white p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#174A7E]">
              03 · Step-by-Step Procedure
            </p>
            <h2 className="mt-1 text-base font-bold text-[#12345A]">
              How to apply step by step
            </h2>
          </div>
          <span className="text-xs font-semibold tabular-nums text-[#174A7E]">
            {completedSteps.length} of {steps.length} completed ({progressPct}%)
          </span>
        </div>

        <ProgressBar value={progressPct} className="mt-3" />

        {/* Step Navigation Controls */}
        {steps.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-y border-[#E8EDF2] bg-[#F5F7FA] px-3 py-2.5 text-xs">
            <span className="font-semibold text-[#12345A]">
              Viewing STEP {String(steps[activeStepIdx]?.stepNumber ?? 1).padStart(2, '0')} of{' '}
              {String(steps.length).padStart(2, '0')}
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={activeStepIdx === 0}
                onClick={() => setActiveStepIdx((i) => Math.max(0, i - 1))}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Previous
              </Button>
              <Button
                type="button"
                variant="blue"
                size="sm"
                disabled={activeStepIdx >= steps.length - 1}
                onClick={() => setActiveStepIdx((i) => Math.min(steps.length - 1, i + 1))}
              >
                Next
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}

        {/* Numbered Steps with Thin Dividers */}
        <ol className="divide-y divide-[#E8EDF2]">
          {steps.map((step, idx) => {
            const done = completedSteps.includes(step.stepNumber);
            const isCurrent = idx === activeStepIdx;
            const padded = String(step.stepNumber).padStart(2, '0');
            return (
              <li
                key={step.stepNumber}
                onClick={() => setActiveStepIdx(idx)}
                className={`py-5 transition-colors ${isCurrent ? 'bg-[#F5F7FA]/60 px-3 -mx-3 rounded' : ''}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#174A7E]">
                        STEP {padded}
                      </span>
                      <span className="text-[#CBD5E1]">—</span>
                      <h3 className="text-[15px] font-bold text-[#12345A]">{step.title}</h3>
                      <span className="rounded border border-[#E8EDF2] bg-white px-2 py-0.5 text-[11px] font-medium capitalize text-[#64748B]">
                        {step.mode === 'offline' ? 'In person' : step.mode}
                      </span>
                      {step.estimatedTime && (
                        <span className="text-xs text-[#64748B]">· {step.estimatedTime}</span>
                      )}
                    </div>

                    <p className="mt-2 text-sm leading-relaxed text-[#273444]">
                      {step.instructions}
                    </p>

                    {step.requiredItems && step.requiredItems.length > 0 && (
                      <p className="mt-2 text-xs text-[#64748B]">
                        <strong className="text-[#12345A]">Documents needed:</strong>{' '}
                        {step.requiredItems.join(', ')}
                      </p>
                    )}

                    {step.importantNote && (
                      <div className="mt-2.5 flex items-start gap-2 rounded border border-[#F6E0A6] bg-[#FEF9EC] px-3 py-2 text-xs text-[#B7791F]">
                        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{step.importantNote}</span>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleStep(step.stepNumber);
                    }}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-medium transition-colors ${
                      done
                        ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#16794B]'
                        : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F5F7FA]'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                    {done ? 'Completed' : 'Mark Done'}
                  </button>
                </div>
              </li>
            );
          })}
        </ol>

        {/* Official Links & Checklist Action */}
        <div className="mt-4 flex flex-col gap-3 border-t border-[#E8EDF2] pt-5 sm:flex-row sm:items-center sm:justify-between">
          {primaryLink && (
            <a href={primaryLink.url} target="_blank" rel="noopener noreferrer">
              <Button variant="primary">
                Open Official Portal <ExternalLink className="h-4 w-4" />
              </Button>
            </a>
          )}
          {isAuthenticated && doc && (
            <Button
              variant="outline"
              loading={markChecklistMutation.isPending}
              onClick={() => markChecklistMutation.mutate()}
            >
              <CheckSquare className="h-4 w-4 text-[#174A7E]" />
              Add to My Checklist
            </Button>
          )}
        </div>
      </section>
      )}

      {/* 3. After You Apply: Verification, Tracking, Renewal (in Procedure order) */}
      {showProcedure && (guide.verificationDetails || guide.trackingDetails || guide.renewalDetails) && (
        <section className="rounded border border-[#E8EDF2] bg-white p-5 sm:p-7">
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#174A7E]">
            04 · After Submission
          </p>
          <h2 className="mt-1 text-base font-bold text-[#12345A]">Verification, Tracking &amp; Renewal</h2>
          <dl className="mt-3 divide-y divide-[#E8EDF2] text-sm">
            {guide.verificationDetails && (
              <div className="py-3">
                <dt className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                  Verification &amp; Appointment
                </dt>
                <dd className="mt-1 leading-relaxed text-[#273444]">{guide.verificationDetails}</dd>
              </div>
            )}
            {guide.trackingDetails && (
              <div className="py-3">
                <dt className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                  Application Tracking
                </dt>
                <dd className="mt-1 leading-relaxed text-[#273444]">{guide.trackingDetails}</dd>
              </div>
            )}
            {guide.renewalDetails && (
              <div className="py-3">
                <dt className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                  Renewal &amp; Corrections
                </dt>
                <dd className="mt-1 leading-relaxed text-[#273444]">{guide.renewalDetails}</dd>
              </div>
            )}
          </dl>
        </section>
      )}

      {/* Application Guide View: Official Reference Links & FAQs */}
      {showGuideInfo && guide.officialLinks && guide.officialLinks.length > 0 && (
        <section className="rounded border border-[#E8EDF2] bg-white p-5 sm:p-7">
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#174A7E]">
            Application Guide
          </p>
          <h2 className="mt-1 text-base font-bold text-[#12345A]">
            {guide.title} — Official Portals &amp; References
          </h2>
          <ul className="mt-3 divide-y divide-[#E8EDF2] border-t border-[#E8EDF2]">
            {guide.officialLinks.map((lnk) => (
              <li key={lnk.url} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="text-sm font-semibold text-[#12345A]">{lnk.label}</p>
                  {lnk.description && (
                    <p className="text-xs text-[#64748B]">{lnk.description}</p>
                  )}
                </div>
                <a
                  href={lnk.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded border border-[#12345A] bg-white px-3 py-1.5 text-xs font-semibold text-[#12345A] hover:bg-[#F5F7FA]"
                >
                  Open Link <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* FAQs */}
      {showGuideInfo && doc && doc.faqs.length > 0 && (
        <section className="rounded border border-[#E8EDF2] bg-white p-5 sm:p-7">
          <h2 className="text-base font-bold text-[#12345A]">Frequently Asked Questions</h2>
          <div className="mt-3 divide-y divide-[#E8EDF2]">
            {doc.faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.question} className="py-3">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 text-left text-sm font-semibold text-[#12345A]"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#64748B] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2 text-sm leading-relaxed text-[#64748B]">{faq.answer}</p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );

  if (isAuthenticated) {
    return (
      <AppShell
        title={guide?.title || 'Application Procedure'}
        subtitle="Structured step-by-step citizen application procedure"
      >
        {inner}
      </AppShell>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FA] text-[#273444]">
      <InstitutionalHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 lg:px-8">{inner}</main>
    </div>
  );
}
