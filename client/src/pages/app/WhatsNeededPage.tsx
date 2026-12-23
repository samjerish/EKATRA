import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ExternalLink, Upload, ListChecks } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { Badge, ProgressBar, Skeleton, EmptyState } from '../../components/ui/Primitives';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { api, getApiErrorMessage } from '../../lib/api';
import { formatDate, getVerificationMeta } from '../../lib/constants';
import { GovernmentDocument, RequirementItemResult, RequirementsCheckResponse } from '../../types';

const STATUS_META = {
  available: {
    label: 'Available',
    className: 'border-[#A7F3D0] bg-[#ECFDF5] text-[#16794B]',
  },
  missing: {
    label: 'Missing',
    className: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]',
  },
  needs_updating: {
    label: 'Needs updating',
    className: 'border-[#F6E0A6] bg-[#FEF9EC] text-[#B7791F]',
  },
  optional: {
    label: 'Optional',
    className: 'border-[#E8EDF2] bg-[#F5F7FA] text-[#64748B]',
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
      toast({ title: 'Requirement updated', description: 'My Drive file link saved.' });
    },
    onError: (err) => {
      toast({ title: 'Could not save selection', description: getApiErrorMessage(err), variant: 'error' });
    },
  });

  const handleSelectDoc = (newSlug: string) => {
    setSelectedSlug(newSlug);
    navigate(`/whats-needed/${newSlug}`, { replace: true });
  };

  const renderSelectControl = (item: RequirementItemResult) => (
    <div className="flex flex-wrap items-center gap-2">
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
        className="w-full min-w-0 rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-medium text-[#273444] focus:border-[#174A7E] focus:outline-none sm:w-56"
      >
        <option value="">Select from My Drive...</option>
        {check?.driveFiles.map((f) => (
          <option key={f._id} value={f._id}>
            {f.title} ({f.fileExtension})
          </option>
        ))}
      </select>
      {!item.matchedFile && (
        <Link to="/drive?upload=1" className="text-xs font-semibold text-[#174A7E] hover:underline">
          Upload
        </Link>
      )}
    </div>
  );

  return (
    <AppShell
      title="What's Needed?"
      subtitle="Compare official supporting document requirements against files stored in My Drive."
      actions={
        <Link to="/drive?upload=1">
          <Button variant="blue" size="sm">
            <Upload className="h-3.5 w-3.5" />
            Upload to My Drive
          </Button>
        </Link>
      }
    >
      <div className="space-y-5">
        {/* Document Selector */}
        <section className="rounded border border-[#E8EDF2] bg-white p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex-1 sm:max-w-md">
              <label className="mb-1 block text-xs font-semibold text-[#12345A]">
                Select Government Document
              </label>
              <select
                value={activeSlug}
                onChange={(e) => handleSelectDoc(e.target.value)}
                className="w-full rounded border border-[#CBD5E1] bg-white px-3 py-2 text-sm font-medium text-[#12345A] focus:border-[#174A7E] focus:outline-none"
              >
                {allDocs.map((d) => (
                  <option key={d._id} value={d.slug}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            {check && (
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <Link
                  to={`/guides/${check.document.slug}`}
                  className="font-semibold text-[#174A7E] hover:underline"
                >
                  Open Application Procedure →
                </Link>
                {check.document.officialApplicationUrl && (
                  <a
                    href={check.document.officialApplicationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#12345A] hover:underline"
                  >
                    Official Portal <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            )}
          </div>
        </section>

        {isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : isError || !check ? (
          <EmptyState
            icon={ListChecks}
            title="Could not load requirements"
            description="Please refresh the page or choose another document."
          />
        ) : (
          <>
            {/* Readiness & Last Updated Information */}
            <section className="rounded border border-[#E8EDF2] bg-white p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-bold text-[#12345A]">
                    {check.document.name} – Required Documents
                  </h2>
                  <Badge className={getVerificationMeta(check.document.verificationStatus).className}>
                    {getVerificationMeta(check.document.verificationStatus).label}
                  </Badge>
                </div>
                <span className="text-xs font-medium tabular-nums text-[#64748B]">
                  {check.summary.mandatoryAvailable} of {check.summary.mandatoryTotal} mandatory
                  documents available ({check.summary.readinessPercentage}%)
                </span>
              </div>

              <ProgressBar value={check.summary.readinessPercentage} className="mt-2.5 h-2" />

              <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 border-t border-[#E8EDF2] pt-3 text-xs text-[#64748B]">
                <span>
                  Last updated:{' '}
                  <strong className="text-[#12345A]">
                    {check.document.requirementsUpdatedAt
                      ? formatDate(check.document.requirementsUpdatedAt)
                      : 'Not recorded'}
                  </strong>
                </span>
                <span>
                  Last verified:{' '}
                  <strong className="text-[#12345A]">
                    {check.document.lastVerifiedAt
                      ? formatDate(check.document.lastVerifiedAt)
                      : 'Requires verification'}
                  </strong>
                </span>
                <span>
                  Source:{' '}
                  {check.document.requirementsSourceUrl || check.document.officialApplicationUrl ? (
                    <a
                      href={
                        check.document.requirementsSourceUrl ||
                        check.document.officialApplicationUrl
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#174A7E] hover:underline"
                    >
                      {check.document.requirementsSourceLabel || check.document.issuingAuthority}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <strong className="text-[#12345A]">
                      {check.document.requirementsSourceLabel || check.document.issuingAuthority}
                    </strong>
                  )}
                </span>
              </div>

              <p className="mt-2 text-[11px] text-[#64748B]">
                Matching a personal file in My Drive helps you track readiness; uploaded copies are
                self-uploaded and not government-verified.
              </p>
            </section>

            {/* Structured Requirements Table */}
            <section className="rounded border border-[#E8EDF2] bg-white">
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E8EDF2] bg-[#F5F7FA] text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                    <tr>
                      <th className="px-5 py-3">Required Document</th>
                      <th className="px-4 py-3">Requirement Type</th>
                      <th className="px-4 py-3">Availability in My Drive</th>
                      <th className="px-5 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EDF2]">
                    {check.requirements.map((item) => {
                      const meta = STATUS_META[item.status];
                      return (
                        <tr key={item.key} className="hover:bg-[#F5F7FA]">
                          <td className="px-5 py-3.5">
                            <p className="font-semibold text-[#12345A]">{item.label}</p>
                            {item.description && (
                              <p className="mt-0.5 text-[11px] text-[#273444]">{item.description}</p>
                            )}
                            <p className="mt-0.5 text-[11px] text-[#64748B]">
                              Accepted formats: {item.acceptedFormats.join(', ')}
                              {item.acceptedAlternatives && item.acceptedAlternatives.length > 0 && (
                                <> · Alternatives: {item.acceptedAlternatives.join(', ')}</>
                              )}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 font-medium text-[#273444]">
                            {item.mandatory ? 'Mandatory' : 'Optional'}
                          </td>
                          <td className="px-4 py-3.5">{renderSelectControl(item)}</td>
                          <td className="px-5 py-3.5">
                            <Badge className={meta.className}>{meta.label}</Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Stacked Requirement Rows */}
              <div className="divide-y divide-[#E8EDF2] md:hidden">
                {check.requirements.map((item) => {
                  const meta = STATUS_META[item.status];
                  return (
                    <div key={item.key} className="space-y-2.5 px-4 py-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold text-[#12345A]">{item.label}</p>
                          <p className="text-[11px] text-[#64748B]">
                            {item.mandatory ? 'Mandatory' : 'Optional'} · {item.acceptedFormats.join(', ')}
                          </p>
                        </div>
                        <Badge className={meta.className}>{meta.label}</Badge>
                      </div>
                      {renderSelectControl(item)}
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}
