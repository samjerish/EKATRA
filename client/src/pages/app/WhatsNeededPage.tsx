import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  AlertCircle,
  Clock,
  Circle,
  ExternalLink,
  ArrowRight,
  Upload,
  ListChecks,
} from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { Card, Badge, ProgressBar, Skeleton, EmptyState } from '../../components/ui/Primitives';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { api, getApiErrorMessage } from '../../lib/api';
import { GovernmentDocument, RequirementItemResult, RequirementsCheckResponse } from '../../types';

const STATUS_META = {
  available: {
    label: 'Ready in My Drive',
    icon: CheckCircle2,
    className: 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]',
  },
  missing: {
    label: 'Missing',
    icon: AlertCircle,
    className: 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]',
  },
  needs_updating: {
    label: 'Needs update',
    icon: Clock,
    className: 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]',
  },
  optional: {
    label: 'Optional',
    icon: Circle,
    className: 'border-[#E5E7EB] bg-[#F9FAFB] text-[#52525B]',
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
      toast({ title: 'Updated', description: 'Your My Drive selection was saved.' });
    },
    onError: (err) => {
      toast({ title: 'Could not save selection', description: getApiErrorMessage(err), variant: 'error' });
    },
  });

  const handleSelectDoc = (newSlug: string) => {
    setSelectedSlug(newSlug);
    navigate(`/whats-needed/${newSlug}`, { replace: true });
  };

  const renderRequirementRow = (item: RequirementItemResult) => {
    const meta = STATUS_META[item.status];
    const Icon = meta.icon;
    return (
      <div
        key={item.key}
        className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-[#0A0A0A]">{item.label}</p>
            <Badge className={meta.className}>
              <Icon className="h-3 w-3" />
              {meta.label}
            </Badge>
          </div>
          <p className="mt-1 text-xs text-[#6B7280]">
            Accepted files: <span className="font-medium text-[#374151]">{item.acceptedFormats.join(', ')}</span>
            {item.matchedFile && (
              <>
                {' '}
                · Matched with <strong className="text-[#0A0A0A]">{item.matchedFile.title}</strong> (self-uploaded)
              </>
            )}
          </p>
        </div>

        <div className="flex w-full shrink-0 flex-wrap items-center gap-2 sm:w-auto">
          <select
            aria-label={`Select file for ${item.label}`}
            value={item.matchedFile?._id || ''}
            onChange={(e) =>
              matchMutation.mutate({
                requirementKey: item.key,
                userDocumentId: e.target.value || null,
                manualStatus: null,
              })
            }
            className="w-full min-w-0 rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-xs font-medium text-[#111827] focus:border-[#2563EB] focus:outline-none sm:w-auto sm:max-w-[220px] sm:py-1.5"
          >
            <option value="">Choose from My Drive...</option>
            {check?.driveFiles.map((f) => (
              <option key={f._id} value={f._id}>
                {f.title} ({f.fileExtension})
              </option>
            ))}
          </select>

          {!item.matchedFile && item.mandatory && (
            <Link to="/drive?upload=1">
              <Button variant="outline" size="sm">
                <Upload className="h-3.5 w-3.5" />
                Upload
              </Button>
            </Link>
          )}
        </div>
      </div>
    );
  };

  const mandatoryItems = check?.requirements.filter((r) => r.mandatory) || [];
  const optionalItems = check?.requirements.filter((r) => !r.mandatory) || [];

  return (
    <AppShell
      title="What's Needed?"
      subtitle="See what papers you need and check if you already have them in My Drive."
      actions={
        <Link to="/drive?upload=1" className="w-full sm:w-auto">
          <Button variant="blue" size="sm" className="w-full sm:w-auto">
            <Upload className="h-3.5 w-3.5" />
            Upload File
          </Button>
        </Link>
      }
    >
      <div className="mx-auto max-w-4xl space-y-6 pb-8">
        {/* Friendly Picker */}
        <Card className="border-[#E5E7EB] p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <label htmlFor="doc-picker" className="block text-sm font-semibold text-[#0A0A0A]">
                Which document are you applying for?
              </label>
              <p className="text-xs text-[#6B7280]">
                Pick a document below to see its exact requirements.
              </p>
            </div>
            <select
              id="doc-picker"
              value={activeSlug}
              onChange={(e) => handleSelectDoc(e.target.value)}
              className="w-full min-w-0 rounded-md border border-[#D1D5DB] bg-white px-3.5 py-2 text-sm font-medium text-[#0A0A0A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15 sm:w-auto sm:min-w-[260px]"
            >
              {allDocs.map((d) => (
                <option key={d._id} value={d.slug}>{d.name}</option>
              ))}
            </select>
          </div>
        </Card>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : isError || !check ? (
          <EmptyState
            icon={ListChecks}
            title="Could not load requirements"
            description="Please choose another document or refresh the page."
          />
        ) : (
          <>
            {/* Plain-English Readiness Card */}
            <Card className="border-[#E5E7EB] p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[#0A0A0A]">{check.document.name}</h2>
                  <p className="mt-1 text-sm text-[#4B5563]">
                    You have{' '}
                    <strong className="text-[#0A0A0A]">
                      {check.summary.mandatoryAvailable} of {check.summary.mandatoryTotal}
                    </strong>{' '}
                    required documents ready in My Drive.
                    {check.summary.missingCount > 0 && (
                      <> ({check.summary.missingCount} still missing)</>
                    )}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link to={`/guides/${check.document.slug}`}>
                    <Button variant="blue">
                      How to Apply <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  {check.document.officialApplicationUrl && (
                    <a href={check.document.officialApplicationUrl} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline">
                        Official Portal <ExternalLink className="h-3.5 w-3.5" />
                      </Button>
                    </a>
                  )}
                </div>
              </div>
              <ProgressBar value={check.summary.readinessPercentage} className="mt-4 h-2.5" />
            </Card>

            {/* Required Documents Section */}
            <Card className="overflow-hidden border-[#E5E7EB]">
              <div className="border-b border-[#E5E7EB] bg-[#F9FAFB] px-6 py-3.5">
                <h3 className="text-sm font-semibold text-[#0A0A0A]">
                  Required documents ({mandatoryItems.length})
                </h3>
              </div>
              <div className="divide-y divide-[#E5E7EB]">
                {mandatoryItems.map(renderRequirementRow)}
              </div>
            </Card>

            {/* Optional Documents Section (only if any) */}
            {optionalItems.length > 0 && (
              <Card className="overflow-hidden border-[#E5E7EB]">
                <div className="border-b border-[#E5E7EB] bg-[#F9FAFB] px-6 py-3.5">
                  <h3 className="text-sm font-semibold text-[#0A0A0A]">
                    Optional or conditional ({optionalItems.length})
                  </h3>
                </div>
                <div className="divide-y divide-[#E5E7EB]">
                  {optionalItems.map(renderRequirementRow)}
                </div>
              </Card>
            )}

            {/* Simple Eligibility & Fee Summary */}
            <Card className="divide-y divide-[#E5E7EB] border-[#E5E7EB]">
              <div className="px-6 py-4">
                <h3 className="text-sm font-semibold text-[#0A0A0A]">Who is eligible?</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#4B5563]">
                  {check.document.eligibility.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              </div>
              <div className="px-6 py-4">
                <h3 className="text-sm font-semibold text-[#0A0A0A]">Official fee</h3>
                <p className="mt-1 text-sm text-[#4B5563]">{check.document.fees}</p>
              </div>
            </Card>

            <p className="text-center text-xs text-[#6B7280]">
              Files linked from My Drive are marked for your own planning only and are not government-verified.
            </p>
          </>
        )}
      </div>
    </AppShell>
  );
}
