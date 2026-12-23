import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Plus,
  ListChecks,
  FileText,
  Clock,
  RefreshCw,
  MapPin,
  ShieldAlert,
} from 'lucide-react';
import { AppShell, InstitutionalHeader } from '../../components/layout/AppShell';
import { Card, Badge, Skeleton } from '../../components/ui/Primitives';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api, getApiErrorMessage, isStaticPreviewWithoutApi } from '../../lib/api';
import { findStaticDocument } from '../../data/staticCatalog';
import { GovernmentDocument } from '../../types';
import { formatDate, getVerificationMeta } from '../../lib/constants';

export function DocumentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: doc, isLoading, isError } = useQuery<GovernmentDocument>({
    queryKey: ['document-detail', id],
    queryFn: async () => {
      if (isStaticPreviewWithoutApi()) {
        const found = findStaticDocument(id);
        if (!found) throw new Error('Not found');
        return found;
      }
      try {
        return (await api.get(`/documents/${id}`)).data.data;
      } catch (err) {
        const fallback = findStaticDocument(id);
        if (fallback) return fallback;
        throw err;
      }
    },
    enabled: Boolean(id),
  });

  const addChecklistMutation = useMutation({
    mutationFn: async () => {
      if (!doc) return;
      await api.post('/checklist', {
        documentId: doc._id,
        lifeStage: doc.lifeStages?.[0] || 'turning_18',
        status: 'pending',
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['checklist'] });
      qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
      toast({ title: 'Added to My Checklist' });
    },
    onError: (err) => {
      toast({ title: 'Could not add document', description: getApiErrorMessage(err), variant: 'info' });
    },
  });

  const inner = isLoading ? (
    <div className="space-y-4">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  ) : isError || !doc ? (
    <Card className="p-8 text-center">
      <p className="text-sm font-semibold text-[#0B2545]">Document not found</p>
      <Link to="/documents" className="mt-3 inline-block">
        <Button variant="outline" size="sm">Back to Government Documents</Button>
      </Link>
    </Card>
  ) : (
    <div className="space-y-5">
      <Link to="/documents" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8] hover:underline">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Government Documents
      </Link>

      <Card className="p-6">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              {typeof doc.categoryId === 'object' && (
                <Badge className="border-[#CBD5E1] bg-[#F8FAFC] text-[#334155]">
                  {doc.categoryId.name}
                </Badge>
              )}
              <Badge className={getVerificationMeta(doc.verificationStatus).className}>
                {getVerificationMeta(doc.verificationStatus).label}
              </Badge>
            </div>
            <h1 className="mt-2.5 text-2xl font-bold text-[#0B2545]">{doc.name}</h1>
            <p className="mt-2 text-sm leading-relaxed text-[#334155]">{doc.description}</p>
            <p className="mt-2 text-xs text-slate-500">
              Issuing authority: <span className="font-medium text-[#0B2545]">{doc.issuingAuthority}</span>
              {doc.lastVerifiedAt && <> · Last verified {formatDate(doc.lastVerifiedAt)}</>}
            </p>
          </div>

          <div className="grid w-full grid-cols-1 gap-2 sm:flex sm:w-auto sm:flex-wrap lg:flex-col">
            <Link to={`/guides/${doc.slug}`}>
              <Button variant="primary" className="w-full">
                Application Procedure <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to={`/whats-needed/${doc.slug}`}>
              <Button variant="blue" className="w-full">
                <ListChecks className="h-4 w-4" /> What's Needed?
              </Button>
            </Link>
            <Button
              variant="outline"
              loading={addChecklistMutation.isPending}
              onClick={() => {
                if (!isAuthenticated) {
                  navigate('/login', { state: { from: `/documents/${doc.slug}` } });
                  return;
                }
                addChecklistMutation.mutate();
              }}
            >
              <Plus className="h-4 w-4" /> Add to My Checklist
            </Button>
            {doc.officialApplicationUrl && (
              <a href={doc.officialApplicationUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="secondary" className="w-full">
                  Official Portal <ExternalLink className="h-3.5 w-3.5" />
                </Button>
              </a>
            )}
          </div>
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <Card className="p-5">
            <h2 className="text-sm font-semibold text-[#0B2545]">Purpose &amp; Benefits</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#334155]">{doc.purpose}</p>
            {doc.benefits.length > 0 && (
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-[#334155]">
                {doc.benefits.map((b) => <li key={b}>{b}</li>)}
              </ul>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="text-sm font-semibold text-[#0B2545]">Eligibility Criteria</h2>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-[#334155]">
              {doc.eligibility.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#0B2545]">Required Supporting Documents</h2>
              <Link to={`/whats-needed/${doc.slug}`} className="text-xs font-medium text-[#1D4ED8] hover:underline">
                Compare with My Drive →
              </Link>
            </div>
            <ul className="mt-3 space-y-2">
              {doc.requiredDocuments.map((item) => (
                <li key={item} className="flex items-start gap-2 rounded border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs text-[#334155]">
                  <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1D4ED8]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>

          {doc.faqs.length > 0 && (
            <Card className="p-5">
              <h2 className="text-sm font-semibold text-[#0B2545]">Frequently Asked Questions</h2>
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

        <div className="space-y-4 lg:col-span-4">
          <Card className="p-5">
            <h3 className="border-b border-[#E2E8F0] pb-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Reference Details
            </h3>
            <dl className="mt-3.5 space-y-3.5 text-xs">
              <div>
                <dt className="font-medium text-slate-500">Official Fees</dt>
                <dd className="mt-0.5 leading-relaxed text-[#0F172A]">{doc.fees}</dd>
              </div>
              {doc.processingTime && (
                <div>
                  <dt className="flex items-center gap-1 font-medium text-slate-500">
                    <Clock className="h-3.5 w-3.5" /> Typical Processing Time
                  </dt>
                  <dd className="mt-0.5 text-[#0F172A]">{doc.processingTime}</dd>
                </div>
              )}
              {doc.typicalValidity && (
                <div>
                  <dt className="flex items-center gap-1 font-medium text-slate-500">
                    <RefreshCw className="h-3.5 w-3.5" /> Validity
                  </dt>
                  <dd className="mt-0.5 text-[#0F172A]">{doc.typicalValidity}</dd>
                </div>
              )}
              <div>
                <dt className="flex items-center gap-1 font-medium text-slate-500">
                  <MapPin className="h-3.5 w-3.5" /> Applicability
                </dt>
                <dd className="mt-0.5 text-[#0F172A]">{doc.applicableStates.join(', ')}</dd>
              </div>
            </dl>
          </Card>

          <div className="rounded-md border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-xs leading-relaxed text-[#92400E]">
            <div className="flex items-start gap-2">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                EKATRA is an independent guidance assistant. Always verify current fees and rules on the official .gov.in portal before submitting an application.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (isAuthenticated) {
    return (
      <AppShell title={doc?.name || 'Document Details'} subtitle="Eligibility, requirements & official links">
        {inner}
      </AppShell>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FA] text-[#273444]">
      <InstitutionalHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">{inner}</main>
    </div>
  );
}
