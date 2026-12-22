import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ListChecks,
  CheckCircle2,
  AlertCircle,
  Clock,
  Circle,
  ExternalLink,
  ArrowRight,
  Upload,
  ShieldAlert,
} from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { Card, Badge, ProgressBar, Skeleton, EmptyState } from '../../components/ui/Primitives';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { api, getApiErrorMessage } from '../../lib/api';
import { GovernmentDocument, RequirementsCheckResponse } from '../../types';

const STATUS_BADGE = {
  available: {
    label: 'Available in My Drive',
    icon: CheckCircle2,
    className: 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]',
  },
  missing: {
    label: 'Missing',
    icon: AlertCircle,
    className: 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]',
  },
  needs_updating: {
    label: 'Needs updating',
    icon: Clock,
    className: 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]',
  },
  optional: {
    label: 'Optional',
    icon: Circle,
    className: 'border-[#CBD5E1] bg-[#F1F5F9] text-[#475569]',
  },
};

export function WhatsNeededPage() {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();
  const [selectedSlug, setSelectedSlug] = useState(slug || 'passport');

  const activeSlug = slug || selectedSlug;

  const { data: allDocs = [] } = useQuery<GovernmentDocument[]>({
    queryKey: ['documents-all-simple'],
    queryFn: async () => (await api.get('/documents', { params: { limit: 100 } })).data.data,
  });

  const { data: check, isLoading, isError } = useQuery<RequirementsCheckResponse>({
    queryKey: ['requirements-check', activeSlug],
    queryFn: async () => (await api.get(`/documents/${activeSlug}/requirements-check`)).data.data,
    enabled: Boolean(isAuthenticated && activeSlug),
  });

  const matchMutation = useMutation({
    mutationFn: async (params: {
      requirementKey: string;
      userDocumentId?: string | null;
      manualStatus?: 'needs_updating' | null;
    }) => {
      await api.put(`/documents/${activeSlug}/requirements-match`, params);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['requirements-check', activeSlug] });
      toast({ title: 'Requirement link updated' });
    },
    onError: (err) => {
      toast({ title: 'Could not update match', description: getApiErrorMessage(err), variant: 'error' });
    },
  });

  const handleSelectDoc = (newSlug: string) => {
    setSelectedSlug(newSlug);
    navigate(`/whats-needed/${newSlug}`, { replace: true });
  };

  return (
    <AppShell
      title="What's Needed?"
      subtitle="Compare official document requirements against files uploaded in My Drive."
      actions={
        <Link to="/drive?upload=1">
          <Button variant="outline" size="sm">
            <Upload className="h-3.5 w-3.5" />
            Upload to My Drive
          </Button>
        </Link>
      }
    >
      <div className="space-y-5">
        {/* Document Selector */}
        <Card className="p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <label htmlFor="doc-picker" className="block text-xs font-semibold text-[#0B2545]">
                Select a government document to check requirements
              </label>
              <p className="text-[11px] text-slate-500">
                Choose any document below to view eligibility, mandatory &amp; optional proofs, and match files from My Drive.
              </p>
            </div>
            <select
              id="doc-picker"
              value={activeSlug}
              onChange={(e) => handleSelectDoc(e.target.value)}
              className="min-w-[260px] rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-[13px] font-medium text-[#0B2545] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
            >
              {allDocs.map((d) => (
                <option key={d._id} value={d.slug}>{d.name}</option>
              ))}
            </select>
          </div>
        </Card>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-72 w-full" />
          </div>
        ) : isError || !check ? (
          <EmptyState
            icon={ListChecks}
            title="Could not load requirements"
            description="Please ensure you are signed in and try selecting another document."
          />
        ) : (
          <div className="space-y-5">
            {/* Readiness Summary Strip */}
            <Card className="p-5">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                  <h2 className="text-lg font-bold text-[#0B2545]">{check.document.name}</h2>
                  <p className="mt-0.5 text-xs text-slate-600">{check.document.issuingAuthority}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link to={`/guides/${check.document.slug}`}>
                    <Button variant="primary" size="sm">
                      Step-by-Step Procedure <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                  {check.document.officialApplicationUrl && (
                    <a href={check.document.officialApplicationUrl} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" size="sm">
                        Official Portal <ExternalLink className="h-3.5 w-3.5" />
                      </Button>
                    </a>
                  )}
                </div>
              </div>

              <div className="mt-4 grid gap-4 border-t border-[#E2E8F0] pt-4 sm:grid-cols-4 sm:items-center">
                <div className="sm:col-span-2">
                  <div className="mb-1.5 flex justify-between text-xs">
                    <span className="font-medium text-[#334155]">Mandatory document readiness</span>
                    <span className="tabular-nums font-bold text-[#0B2545]">
                      {check.summary.mandatoryAvailable} / {check.summary.mandatoryTotal} ({check.summary.readinessPercentage}%)
                    </span>
                  </div>
                  <ProgressBar value={check.summary.readinessPercentage} />
                </div>
                <div className="flex gap-5 text-xs sm:col-span-2 sm:justify-end">
                  <div>
                    <span className="text-slate-500">Missing:</span>{' '}
                    <strong className="text-[#991B1B]">{check.summary.missingCount}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Needs updating:</span>{' '}
                    <strong className="text-[#92400E]">{check.summary.needsUpdatingCount}</strong>
                  </div>
                </div>
              </div>
            </Card>

            {/* Requirements Matching Table */}
            <Card className="overflow-hidden">
              <div className="border-b border-[#D8E0E8] bg-[#F8FAFC] px-5 py-3">
                <h3 className="text-xs font-semibold tracking-wider text-[#0B2545] uppercase">
                  Supporting Documents Comparison (against My Drive)
                </h3>
              </div>

              <div className="divide-y divide-[#E2E8F0]">
                {check.requirements.map((item) => {
                  const badge = STATUS_BADGE[item.status];
                  const Icon = badge.icon;
                  return (
                    <div key={item.key} className="grid gap-3 px-5 py-4 lg:grid-cols-12 lg:items-center">
                      <div className="lg:col-span-5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-[#0B2545]">{item.label}</span>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-500">
                          {item.mandatory ? 'Mandatory' : 'Optional'} · Accepted formats:{' '}
                          <span className="font-mono">{item.acceptedFormats.join(', ')}</span>
                        </p>
                      </div>

                      <div className="lg:col-span-3">
                        <Badge className={badge.className}>
                          <Icon className="h-3 w-3" />
                          {badge.label}
                        </Badge>
                        {item.matchedFile && (
                          <p className="mt-1 text-[10.5px] text-slate-500">
                            {item.matchSource === 'selected' ? 'Linked by you' : 'Suggested match'} · Self-uploaded
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 lg:col-span-4 lg:justify-end">
                        <select
                          aria-label={`Select My Drive file for ${item.label}`}
                          value={item.matchedFile?._id || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            matchMutation.mutate({
                              requirementKey: item.key,
                              userDocumentId: val || null,
                              manualStatus: null,
                            });
                          }}
                          className="max-w-[210px] rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#334155]"
                        >
                          <option value="">-- Select from My Drive --</option>
                          {check.driveFiles.map((f) => (
                            <option key={f._id} value={f._id}>
                              {f.title} ({f.fileExtension})
                            </option>
                          ))}
                        </select>

                        {item.matchedFile && item.status !== 'needs_updating' && (
                          <button
                            type="button"
                            onClick={() =>
                              matchMutation.mutate({
                                requirementKey: item.key,
                                userDocumentId: item.matchedFile!._id,
                                manualStatus: 'needs_updating',
                              })
                            }
                            className="rounded border border-[#FDE68A] bg-[#FFFBEB] px-2 py-1 text-[11px] font-medium text-[#92400E] hover:bg-[#FEF3C7]"
                          >
                            Flag update
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Eligibility & Fees Reference */}
            <div className="grid gap-4 md:grid-cols-2">
              <Card className="p-5">
                <h3 className="text-xs font-semibold tracking-wider text-[#0B2545] uppercase">
                  Eligibility Criteria
                </h3>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-[#334155]">
                  {check.document.eligibility.map((e) => <li key={e}>{e}</li>)}
                </ul>
              </Card>

              <Card className="p-5">
                <h3 className="text-xs font-semibold tracking-wider text-[#0B2545] uppercase">
                  Application Requirements &amp; Published Fees
                </h3>
                <p className="mt-3 text-xs leading-relaxed text-[#334155]">{check.document.fees}</p>
                {check.document.processingTime && (
                  <p className="mt-2 text-xs text-slate-600">
                    <strong>Typical processing time:</strong> {check.document.processingTime}
                  </p>
                )}
              </Card>
            </div>

            <div className="rounded-md border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-xs text-[#92400E]">
              <div className="flex items-start gap-2">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <p>
                  Note: Matching a file from My Drive only confirms you have a personal copy available. It does <strong>not</strong> mark the file as officially government-verified.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
