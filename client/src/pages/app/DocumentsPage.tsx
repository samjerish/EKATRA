import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Search, ExternalLink, FileText } from 'lucide-react';
import { AppShell, InstitutionalHeader } from '../../components/layout/AppShell';
import { Badge, Skeleton, EmptyState } from '../../components/ui/Primitives';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { api, isStaticPreviewWithoutApi } from '../../lib/api';
import { STATIC_DOCUMENTS } from '../../data/staticCatalog';
import { GovernmentDocument } from '../../types';
import { AGE_GROUPS, getVerificationMeta } from '../../lib/constants';

export function DocumentsPage() {
  const { isAuthenticated } = useAuth();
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
            <section key={group.id} className="rounded border border-[#E8EDF2] bg-white">
              <div className="flex items-center justify-between border-b border-[#E8EDF2] bg-[#F5F7FA] px-4 py-2.5 sm:px-5">
                <h2 className="text-xs font-bold uppercase tracking-[0.06em] text-[#12345A]">
                  {group.label}
                </h2>
                <span className="text-xs text-[#64748B]">
                  {group.docs.length} document{group.docs.length === 1 ? '' : 's'}
                </span>
              </div>

              {/* Desktop Structured Directory Table */}
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E8EDF2] bg-white text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                    <tr>
                      <th className="px-5 py-2.5 w-[22%]">Document Name</th>
                      <th className="px-4 py-2.5 w-[32%]">Description &amp; Eligibility</th>
                      <th className="px-4 py-2.5 w-[16%]">Issuing Authority</th>
                      <th className="px-4 py-2.5 w-[12%]">Availability</th>
                      <th className="px-5 py-2.5 text-right w-[18%]">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EDF2]">
                    {group.docs.map((doc) => {
                      const verification = getVerificationMeta(doc.verificationStatus);
                      return (
                        <tr key={doc._id} className="align-top hover:bg-[#F5F7FA]">
                          <td className="px-5 py-3.5">
                            <Link
                              to={`/documents/${doc.slug}`}
                              className="text-sm font-semibold text-[#12345A] hover:text-[#174A7E] hover:underline"
                            >
                              {doc.name}
                            </Link>
                            <div className="mt-1">
                              <Badge className={verification.className}>{verification.label}</Badge>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-[#273444]">
                            <p className="line-clamp-2 leading-relaxed">{doc.description}</p>
                            {doc.eligibility?.[0] && (
                              <p className="mt-1 text-[11px] text-[#64748B]">
                                Eligibility: {doc.eligibility[0]}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-3.5 text-[#64748B]">
                            {doc.issuingAuthority.split('(')[0].trim()}
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`inline-block rounded border px-2 py-0.5 text-[11px] font-medium ${
                                doc.onlineAvailable
                                  ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#16794B]'
                                  : 'border-[#E8EDF2] bg-[#F5F7FA] text-[#64748B]'
                              }`}
                            >
                              {doc.onlineAvailable ? 'Online & Offline' : 'Offline / State'}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                              <Link
                                to={`/documents/${doc.slug}`}
                                className="inline-flex items-center rounded border border-[#CBD5E1] bg-white px-2.5 py-1 text-[11.5px] font-semibold text-[#12345A] hover:border-[#12345A] hover:bg-[#F5F7FA]"
                              >
                                Details
                              </Link>
                              <Link
                                to={`/guides/${doc.slug}`}
                                className="inline-flex items-center rounded border border-[#174A7E] bg-[#174A7E] px-2.5 py-1 text-[11.5px] font-semibold text-white hover:bg-[#12345A]"
                              >
                                Procedure
                              </Link>
                              {doc.officialApplicationUrl && (
                                <a
                                  href={doc.officialApplicationUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded border border-[#12345A] bg-white px-2.5 py-1 text-[11.5px] font-semibold text-[#12345A] hover:bg-[#F5F7FA]"
                                >
                                  Portal <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile / Tablet Compact Rows */}
              <div className="divide-y divide-[#E8EDF2] lg:hidden">
                {group.docs.map((doc) => {
                  const verification = getVerificationMeta(doc.verificationStatus);
                  return (
                    <div key={doc._id} className="space-y-2 px-4 py-3.5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <Link
                          to={`/documents/${doc.slug}`}
                          className="text-sm font-semibold text-[#12345A] hover:underline"
                        >
                          {doc.name}
                        </Link>
                        <Badge className={verification.className}>{verification.label}</Badge>
                      </div>
                      <p className="text-xs leading-relaxed text-[#64748B]">{doc.description}</p>
                      <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                        <Link
                          to={`/documents/${doc.slug}`}
                          className="inline-flex items-center rounded border border-[#CBD5E1] bg-white px-3 py-1.5 font-semibold text-[#12345A] hover:bg-[#F5F7FA]"
                        >
                          Details
                        </Link>
                        <Link
                          to={`/guides/${doc.slug}`}
                          className="inline-flex items-center rounded border border-[#174A7E] bg-[#174A7E] px-3 py-1.5 font-semibold text-white hover:bg-[#12345A]"
                        >
                          Procedure
                        </Link>
                        {doc.officialApplicationUrl && (
                          <a
                            href={doc.officialApplicationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded border border-[#12345A] bg-white px-3 py-1.5 font-semibold text-[#12345A] hover:bg-[#F5F7FA]"
                          >
                            Portal <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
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
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <h1 className="text-lg font-bold text-[#12345A] sm:text-xl">
            Government Document Directory
          </h1>
          <p className="mt-0.5 text-xs text-[#64748B] sm:text-[13px]">
            Essential Indian government documents organized by age, eligibility, and official portal.
          </p>
        </div>
      </div>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">{body}</main>
    </div>
  );
}
