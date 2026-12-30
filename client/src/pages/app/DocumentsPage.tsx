import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  ExternalLink,
  FileText,
  ChevronRight,
  ListChecks,
  Info,
  Clock,
} from 'lucide-react';
import { AppShell, InstitutionalHeader } from '../../components/layout/AppShell';
import { Skeleton, EmptyState } from '../../components/ui/Primitives';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { useAuth } from '../../context/AuthContext';
import { api, isStaticPreviewWithoutApi } from '../../lib/api';
import { STATIC_DOCUMENTS } from '../../data/staticCatalog';
import { GovernmentDocument } from '../../types';
import { AGE_GROUPS } from '../../lib/constants';

export function DocumentsPage() {
  const { isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [selectedAge, setSelectedAge] = useState('all');
  const [onlineOnly, setOnlineOnly] = useState(false);

  const { data: documents = [], isLoading } = useQuery<GovernmentDocument[]>({
    queryKey: ['documents', search, onlineOnly],
    queryFn: async () => {
      const filterStatic = () =>
        STATIC_DOCUMENTS.filter((d) => {
          if (onlineOnly && !d.onlineAvailable) return false;
          if (!search.trim()) return true;
          const q = search.trim().toLowerCase();
          return (
            d.name.toLowerCase().includes(q) ||
            d.description.toLowerCase().includes(q) ||
            d.issuingAuthority.toLowerCase().includes(q) ||
            d.tags.some((t) => t.toLowerCase().includes(q))
          );
        });

      if (isStaticPreviewWithoutApi()) return filterStatic();
      try {
        const params: Record<string, string> = { limit: '100' };
        if (search.trim()) params.search = search.trim();
        if (onlineOnly) params.onlineOnly = 'true';
        return (await api.get('/documents', { params })).data.data;
      } catch {
        return filterStatic();
      }
    },
  });

  const activeSlug = searchParams.get('doc');
  const selectedDoc =
    activeSlug
      ? documents.find((d) => d.slug === activeSlug) ||
        STATIC_DOCUMENTS.find((d) => d.slug === activeSlug) ||
        null
      : null;

  const openDocPopup = (doc: GovernmentDocument) => {
    const next = new URLSearchParams(searchParams);
    next.set('doc', doc.slug);
    setSearchParams(next);
  };

  const closeDocPopup = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('doc');
    setSearchParams(next, { replace: true });
  };

  const grouped = AGE_GROUPS.filter((g) => selectedAge === 'all' || g.id === selectedAge)
    .map((group) => ({
      ...group,
      docs: documents.filter((d) => (d.ageGroup || '18_plus') === group.id),
    }))
    .filter((g) => g.docs.length > 0);

  const body = (
    <div className="space-y-5">
      {/* Search & Age-Group Filter Bar */}
      <section className="rounded border border-[#E8EDF2] bg-white p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Aadhaar, PAN, Passport, Voter ID, Driving Licence, Certificates..."
              className="w-full rounded border border-[#CBD5E1] bg-white py-2 pr-3 pl-9 text-[13px] text-[#273444] placeholder:text-[#94A3B8] focus:border-[#174A7E] focus:outline-none focus:ring-2 focus:ring-[#174A7E]/15"
            />
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded border border-[#CBD5E1] bg-[#F5F7FA] px-3 py-2 text-xs font-medium text-[#12345A]">
            <input
              type="checkbox"
              checked={onlineOnly}
              onChange={(e) => setOnlineOnly(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-[#CBD5E1] text-[#174A7E]"
            />
            Online portal available
          </label>
        </div>

        <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible">
          <button
            type="button"
            onClick={() => setSelectedAge('all')}
            className={`shrink-0 rounded border px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedAge === 'all'
                ? 'border-[#12345A] bg-[#12345A] text-white'
                : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F5F7FA]'
            }`}
          >
            All Age Groups
          </button>
          {AGE_GROUPS.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setSelectedAge(g.id)}
              className={`shrink-0 rounded border px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedAge === g.id
                  ? 'border-[#174A7E] bg-[#174A7E] text-white'
                  : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F5F7FA]'
              }`}
            >
              {g.shortLabel}
            </button>
          ))}
        </div>
      </section>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-24 w-full" />)}
        </div>
      ) : grouped.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No matching documents"
          description="Try a different keyword or select All Age Groups."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearch('');
                setSelectedAge('all');
                setOnlineOnly(false);
              }}
            >
              Reset filters
            </Button>
          }
        />
      ) : (
        <div className="space-y-6">
          {grouped.map((group) => (
            <section key={group.id} className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-xs font-bold uppercase tracking-[0.06em] text-[#12345A]">
                  {group.label}
                </h2>
                <span className="text-xs text-[#64748B]">
                  {group.docs.length} document{group.docs.length === 1 ? '' : 's'}
                </span>
              </div>

              {/* Separate Stacked Government Document Cards */}
              <div className="space-y-2">
                {group.docs.map((doc) => (
                  <button
                    key={doc._id}
                    type="button"
                    onClick={() => openDocPopup(doc)}
                    className="flex w-full items-center justify-between gap-3 rounded border border-[#E8EDF2] bg-white px-4 py-3.5 text-left transition-colors hover:border-[#174A7E] hover:bg-[#F8FAFC] sm:px-5"
                  >
                    <span className="text-sm font-semibold text-[#12345A]">{doc.name}</span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[#64748B]" />
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Options Popup when clicking a Government Document */}
      <Modal
        open={Boolean(selectedDoc)}
        onClose={closeDocPopup}
        title={selectedDoc?.name || ''}
        description={
          selectedDoc
            ? selectedDoc.issuingAuthority.split('(')[0].trim()
            : undefined
        }
        maxWidth="max-w-lg"
      >
        {selectedDoc && (
          <div className="space-y-4 pb-2">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8EDF2] bg-[#F8FAFC] px-3.5 py-2.5 text-xs">
              <span className="text-[#64748B]">
                Availability:{' '}
                <strong className="font-semibold text-[#12345A]">
                  {selectedDoc.onlineAvailable ? 'Online & Offline' : 'Offline / State'}
                </strong>
              </span>
              <span className="text-[#64748B]">
                Fees:{' '}
                <strong className="font-semibold text-[#12345A]">
                  {selectedDoc.fees.split('.')[0]}
                </strong>
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <Link
                to={`/documents/${selectedDoc.slug}`}
                className="group flex items-center justify-between gap-3 rounded border border-[#CBD5E1] bg-white px-4 py-3.5 transition-colors hover:border-[#12345A] hover:bg-[#F5F7FA]"
              >
                <div className="flex items-center gap-3">
                  <Info className="h-4.5 w-4.5 shrink-0 text-[#174A7E]" />
                  <div>
                    <p className="text-sm font-semibold text-[#12345A]">Details</p>
                    <p className="text-xs text-[#64748B]">Eligibility, fees &amp; required papers</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#94A3B8] group-hover:text-[#12345A]" />
              </Link>

              <Link
                to={`/guides/${selectedDoc.slug}?view=procedure`}
                className="group flex items-center justify-between gap-3 rounded border border-[#12345A] bg-[#12345A] px-4 py-3.5 text-white transition-colors hover:bg-[#174A7E]"
              >
                <div className="flex items-center gap-3">
                  <ListChecks className="h-4.5 w-4.5 shrink-0 text-white" />
                  <div>
                    <p className="text-sm font-semibold">Procedure</p>
                    <p className="text-xs text-white/80">Overview, steps, tracking &amp; renewal</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-white/80" />
              </Link>

              <Link
                to={`/guides/${selectedDoc.slug}?view=easy-apply`}
                className="group flex items-center justify-between gap-3 rounded border border-[#CBD5E1] bg-white px-4 py-3.5 transition-colors hover:border-[#12345A] hover:bg-[#F5F7FA]"
              >
                <div className="flex items-center gap-3">
                  <Clock className="h-4.5 w-4.5 shrink-0 text-[#174A7E]" />
                  <div>
                    <p className="text-sm font-semibold text-[#12345A]">
                      Easy Apply, Pricing &amp; Time
                    </p>
                    <p className="text-xs text-[#64748B]">
                      Easiest route, official fees &amp; delay info
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#94A3B8] group-hover:text-[#12345A]" />
              </Link>

              {(selectedDoc.officialApplicationUrl || selectedDoc.officialInformationUrl) && (
                <a
                  href={selectedDoc.officialApplicationUrl || selectedDoc.officialInformationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={closeDocPopup}
                  className="group flex items-center justify-between gap-3 rounded border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-3.5 transition-colors hover:border-[#12345A] hover:bg-white"
                >
                  <div className="flex items-center gap-3">
                    <ExternalLink className="h-4.5 w-4.5 shrink-0 text-[#174A7E]" />
                    <div>
                      <p className="text-sm font-semibold text-[#12345A]">Official Website Link</p>
                      <p className="text-xs text-[#64748B]">Open official government portal</p>
                    </div>
                  </div>
                  <ExternalLink className="h-4 w-4 shrink-0 text-[#64748B] group-hover:text-[#12345A]" />
                </a>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );

  if (isAuthenticated) {
    return (
      <AppShell
        title="Government Document Directory"
        subtitle="Essential Indian government documents organized by age, eligibility, and official portal."
      >
        {body}
      </AppShell>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FA] text-[#273444]">
      <InstitutionalHeader />
      <div className="border-b border-[#E8EDF2] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#174A7E]">
              Citizen Services · भारत नागरिक दस्तावेज़
            </p>
            <h1 className="mt-0.5 text-lg font-bold text-[#12345A] sm:text-xl">
              Government Document Directory
            </h1>
            <p className="mt-0.5 text-xs text-[#64748B] sm:text-[13px]">
              Select any document to view details, application procedure, or official portal.
            </p>
          </div>
          <div className="hidden shrink-0 items-center gap-1.5 rounded border border-[#E8EDF2] bg-[#F8FAFC] px-3 py-2 sm:flex">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF9933]" />
            <span className="h-2.5 w-2.5 rounded-full border border-[#CBD5E1] bg-white" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#138808]" />
            <span className="ml-1 text-[11px] font-semibold text-[#12345A]">18 Verified Guides</span>
          </div>
        </div>
      </div>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">{body}</main>
    </div>
  );
}
