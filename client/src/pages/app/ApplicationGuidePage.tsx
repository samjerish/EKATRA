import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  CalendarCheck,
  ShieldAlert,
  ListChecks,
  FileText,
} from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { Footer } from '../../components/layout/Footer';
import { Card, Badge, ProgressBar, Skeleton } from '../../components/ui/Primitives';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { ApplicationGuide, GovernmentDocument } from '../../types';
import { formatDate, getVerificationMeta } from '../../lib/constants';

export function ApplicationGuidePage() {
  const { documentId } = useParams<{ documentId: string }>();
  const { isAuthenticated } = useAuth();
  const [activeIdx, setActiveIdx] = useState(0);
  const [completed, setCompleted] = useState<number[]>([]);

  const { data: guide, isLoading, isError } = useQuery<ApplicationGuide>({
    queryKey: ['application-guide', documentId],
    queryFn: async () => (await api.get(`/guides/${documentId}`)).data.data,
    enabled: Boolean(documentId),
  });

  const doc = guide && typeof guide.documentId === 'object' ? (guide.documentId as GovernmentDocument) : null;
  const steps = guide?.steps || [];
  const primaryLink = guide?.officialLinks?.find((l) => l.isPrimary) || guide?.officialLinks?.[0];
  const isSummaryView = activeIdx >= steps.length && steps.length > 0;
  const currentStep = !isSummaryView ? steps[activeIdx] : undefined;
  const progressPct =
    steps.length > 0
      ? Math.round((Math.min(activeIdx + 1, steps.length) / steps.length) * 100)
      : 0;

  const toggleDone = (num: number) => {
    setCompleted((prev) => (prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num]));
  };

  const inner = isLoading ? (
    <div className="space-y-4">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-72 w-full" />
    </div>
  ) : isError || !guide ? (
    <Card className="p-8 text-center">
      <p className="text-sm font-semibold text-[#0B2545]">Application procedure not found</p>
      <Link to="/guides" className="mt-3 inline-block">
        <Button variant="outline" size="sm">Back to Application Guides</Button>
      </Link>
    </Card>
  ) : (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <Link to="/guides" className="inline-flex items-center gap-1 font-medium text-[#1D4ED8] hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> All Application Guides
        </Link>
        {guide.lastVerifiedAt && (
          <span className="inline-flex items-center gap-1 text-slate-500">
            <CalendarCheck className="h-3.5 w-3.5 text-[#1D4ED8]" />
            Last verified: {formatDate(guide.lastVerifiedAt)}
          </span>
        )}
      </div>

      {/* Section 1: Document Overview + Section 4: Application Portal */}
      <Card className="p-6">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              {doc && (
                <Badge className={getVerificationMeta(doc.verificationStatus).className}>
                  {getVerificationMeta(doc.verificationStatus).label}
                </Badge>
              )}
              <Badge className="border-[#CBD5E1] bg-[#F8FAFC] text-[#334155]">
                {steps.length} numbered steps
              </Badge>
            </div>
            <h1 className="mt-2.5 text-2xl font-bold text-[#0B2545]">{guide.title}</h1>
            <p className="mt-2 text-sm leading-relaxed text-[#334155]">{guide.introduction}</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2 lg:flex-col">
            {primaryLink && (
              <a href={primaryLink.url} target="_blank" rel="noopener noreferrer">
                <Button variant="blue" className="w-full">
                  Open {primaryLink.label} <ExternalLink className="h-3.5 w-3.5" />
                </Button>
              </a>
            )}
            {doc && (
              <Link to={`/whats-needed/${doc.slug}`}>
                <Button variant="outline" className="w-full">
                  <ListChecks className="h-4 w-4 text-[#1D4ED8]" /> What's Needed?
                </Button>
              </Link>
            )}
          </div>
        </div>
      </Card>

      {/* Sections 2 & 3: Eligibility + Required Documents */}
      {doc && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="p-5">
            <h2 className="text-xs font-semibold tracking-wider text-[#0B2545] uppercase">
              2. Eligibility
            </h2>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-[#334155]">
              {doc.eligibility.map((e) => <li key={e}>{e}</li>)}
            </ul>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold tracking-wider text-[#0B2545] uppercase">
                3. Required Documents
              </h2>
              <Link to={`/whats-needed/${doc.slug}`} className="text-[11px] font-medium text-[#1D4ED8] hover:underline">
                Check My Drive →
              </Link>
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#334155]">
              {doc.requiredDocuments.map((r) => (
                <li key={r} className="flex items-start gap-2">
                  <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1D4ED8]" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}

      {/* Section 5: Interactive Step-by-Step Procedure */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="p-4 lg:col-span-4">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold text-[#0B2545]">5. Step-by-Step Progress</span>
            <span className="tabular-nums font-semibold text-[#1D4ED8]">
              {completed.length}/{steps.length} done
            </span>
          </div>
          <ProgressBar value={progressPct} className="mb-4" />

          <ol className="space-y-1.5">
            {steps.map((s, idx) => {
              const isActive = !isSummaryView && idx === activeIdx;
              const isDone = completed.includes(s.stepNumber);
              return (
                <li key={s.stepNumber}>
                  <button
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`flex w-full items-start gap-2.5 rounded-md border px-3 py-2 text-left text-xs transition-colors ${
                      isActive
                        ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#0B2545]'
                        : 'border-transparent hover:bg-[#F4F6F9] text-[#334155]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-sm text-[11px] font-bold ${
                        isDone
                          ? 'bg-[#047857] text-white'
                          : isActive
                            ? 'bg-[#0B2545] text-white'
                            : 'bg-[#E2E8F0] text-[#334155]'
                      }`}
                    >
                      {isDone ? '✓' : s.stepNumber}
                    </span>
                    <span className="font-medium leading-snug">{s.title}</span>
                  </button>
                </li>
              );
            })}
            <li>
              <button
                type="button"
                onClick={() => setActiveIdx(steps.length)}
                className={`flex w-full items-center gap-2.5 rounded-md border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                  isSummaryView
                    ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#0B2545]'
                    : 'border-transparent text-[#334155] hover:bg-[#F4F6F9]'
                }`}
              >
                <CheckCircle2 className="h-4 w-4 text-[#047857]" />
                Final Application Summary
              </button>
            </li>
          </ol>
        </Card>

        <Card className="p-6 lg:col-span-8">
          {currentStep ? (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                <span className="text-xs font-semibold tracking-wider text-[#1D4ED8] uppercase">
                  Step {currentStep.stepNumber} of {steps.length} · {currentStep.mode}
                </span>
                {currentStep.estimatedTime && (
                  <span className="text-xs text-slate-500">Est. time: {currentStep.estimatedTime}</span>
                )}
              </div>

              <h3 className="mt-3 text-lg font-bold text-[#0B2545]">{currentStep.title}</h3>

              <div className="mt-4 space-y-4">
                <div>
                  <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                    Action Required
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#0F172A]">
                    {currentStep.instructions}
                  </p>
                </div>

                {currentStep.requiredItems && currentStep.requiredItems.length > 0 && (
                  <div>
                    <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                      Keep Ready
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {currentStep.requiredItems.map((item) => (
                        <Badge key={item} className="border-[#CBD5E1] bg-[#F8FAFC] text-[#334155]">
                          {item}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {primaryLink && (
                  <div className="rounded-md border border-[#BFDBFE] bg-[#EFF6FF] p-3 text-xs text-[#1E3A8A]">
                    <span className="font-semibold">Official Portal Link: </span>
                    <a href={primaryLink.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-[#0B2545]">
                      {primaryLink.url}
                    </a>
                  </div>
                )}

                {currentStep.importantNote && (
                  <div className="flex items-start gap-2 rounded-md border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#92400E]">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                    <p><strong>Important Note:</strong> {currentStep.importantNote}</p>
                  </div>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
                <Button
                  variant={completed.includes(currentStep.stepNumber) ? 'blue' : 'outline'}
                  size="sm"
                  onClick={() => toggleDone(currentStep.stepNumber)}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {completed.includes(currentStep.stepNumber) ? 'Step Completed' : 'Mark Step Complete'}
                </Button>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={activeIdx === 0}
                    onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Previous
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setActiveIdx((i) => Math.min(steps.length, i + 1))}
                  >
                    {activeIdx === steps.length - 1 ? 'View Summary' : 'Next'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <h3 className="text-lg font-bold text-[#0B2545]">Final Application Summary</h3>
              <p className="mt-1 text-xs text-slate-600">
                Review before proceeding to the official government portal.
              </p>

              <div className="mt-4 space-y-3 rounded-md border border-[#D8E0E8] bg-[#F8FAFC] p-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">Document</span>
                  <strong className="text-[#0B2545]">{doc?.name || guide.title}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Steps marked completed</span>
                  <strong className="text-[#047857]">{completed.length} of {steps.length}</strong>
                </div>
                {doc?.fees && (
                  <div className="border-t border-[#E2E8F0] pt-2.5">
                    <span className="block font-medium text-slate-600">Published Fees</span>
                    <span className="mt-0.5 block text-[#0F172A]">{doc.fees}</span>
                  </div>
                )}
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {primaryLink && (
                  <a href={primaryLink.url} target="_blank" rel="noopener noreferrer">
                    <Button variant="blue">
                      Proceed to Official Portal <ExternalLink className="h-3.5 w-3.5" />
                    </Button>
                  </a>
                )}
                <Link to="/checklist">
                  <Button variant="outline">Update My Checklist</Button>
                </Link>
                <Button variant="ghost" onClick={() => setActiveIdx(0)}>
                  Review from Step 1
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Sections 6, 7, 8, 9 */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-xs font-semibold tracking-wider text-[#0B2545] uppercase">6. Fees</h2>
          <p className="mt-2 text-xs leading-relaxed text-[#334155]">
            {doc?.fees || 'Verify latest published fees on the official portal.'}
          </p>
        </Card>
        <Card className="p-5">
          <h2 className="text-xs font-semibold tracking-wider text-[#0B2545] uppercase">
            7. Appointment Requirements
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#334155]">
            {guide.verificationDetails || 'Check whether your state requires an in-person appointment.'}
          </p>
        </Card>
        <Card className="p-5">
          <h2 className="text-xs font-semibold tracking-wider text-[#0B2545] uppercase">
            8. Verification Procedure
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#334155]">
            {guide.offlineSteps?.[0] || guide.verificationDetails || 'Follow verification instructions on the official portal.'}
          </p>
        </Card>
        <Card className="p-5">
          <h2 className="text-xs font-semibold tracking-wider text-[#0B2545] uppercase">
            9. Application Tracking
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#334155]">
            {guide.trackingDetails || 'Use your official acknowledgement number on the portal tracking page.'}
          </p>
        </Card>
      </div>

      {/* Section 10: FAQs */}
      {doc?.faqs && doc.faqs.length > 0 && (
        <Card className="p-5">
          <h2 className="text-xs font-semibold tracking-wider text-[#0B2545] uppercase">
            10. Frequently Asked Questions
          </h2>
          <div className="mt-3 divide-y divide-[#E2E8F0]">
            {doc.faqs.map((faq) => (
              <div key={faq.question} className="py-3 first:pt-0 last:pb-0">
                <p className="text-xs font-semibold text-[#0B2545]">{faq.question}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{faq.answer}</p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );

  if (isAuthenticated) {
    return (
      <AppShell title={guide?.title || 'Application Procedure'} subtitle="Structured official application steps">
        {inner}
      </AppShell>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F6F9]">
      <PublicNavbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{inner}</main>
      <Footer />
    </div>
  );
}
