import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Search, ArrowRight, ExternalLink, ListChecks, FileText } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { Footer } from '../../components/layout/Footer';
import { Card, Badge, Skeleton, EmptyState } from '../../components/ui/Primitives';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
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
      const params: Record<string, string> = { limit: '100' };
      if (search.trim()) params.search = search.trim();
      if (onlineOnly) params.onlineOnly = 'true';
      return (await api.get('/documents', { params })).data.data;
    },
  });

  const grouped = AGE_GROUPS.filter((g) => selectedAge === 'all' || g.id === selectedAge)
    .map((group) => ({
      ...group,
      docs: documents.filter((d) => (d.ageGroup || '18_plus') === group.id),
    }))
    .filter((g) => g.docs.length > 0);

  const content = (
    <div className="space-y-6">
      <Card className="p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Aadhaar, PAN, Passport, Voter ID, Driving Licence, Certificates..."
              className="w-full rounded-md border border-[#D1D5DB] bg-white py-2 pr-3 pl-9 text-[13px] text-[#0A0A0A] placeholder:text-neutral-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
            />
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#D1D5DB] bg-[#F9FAFB] px-3 py-2 text-xs font-medium text-[#111827]">
            <input
              type="checkbox"
              checked={onlineOnly}
              onChange={(e) => setOnlineOnly(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-neutral-300 text-[#2563EB]"
            />
            Online available
          </label>
        </div>

        {/* Age-Wise Filter Pills — horizontally scrollable on small phones */}
        <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible">
          <button
            type="button"
            onClick={() => setSelectedAge('all')}
            className={`shrink-0 rounded border px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedAge === 'all'
                ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white'
                : 'border-[#D1D5DB] bg-white text-[#111827] hover:bg-[#F3F4F6]'
            }`}
          >
            All Ages
          </button>
          {AGE_GROUPS.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setSelectedAge(g.id)}
              className={`shrink-0 rounded border px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedAge === g.id
                  ? 'border-[#2563EB] bg-[#2563EB] text-white'
                  : 'border-[#D1D5DB] bg-white text-[#111827] hover:bg-[#F3F4F6]'
              }`}
            >
              {g.shortLabel}
            </button>
          ))}
        </div>
      </Card>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-44 w-full" />)}
        </div>
      ) : grouped.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No documents found"
          description="Try a different keyword or select All Ages."
          action={
            <Button variant="outline" size="sm" onClick={() => { setSearch(''); setSelectedAge('all'); setOnlineOnly(false); }}>
              Reset filters
            </Button>
          }
        />
      ) : (
        <div className="space-y-8">
          {grouped.map((group) => (
            <section key={group.id}>
              <div className="mb-3 flex items-center justify-between border-b border-[#E5E7EB] pb-2">
                <h2 className="text-sm font-bold tracking-wide text-[#0A0A0A] uppercase">
                  {group.label}
                </h2>
                <span className="shrink-0 whitespace-nowrap text-xs text-neutral-500">
                  {group.docs.length} document{group.docs.length === 1 ? '' : 's'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
                {group.docs.map((doc) => {
                  const verification = getVerificationMeta(doc.verificationStatus);
                  return (
                    <Card key={doc._id} className="flex flex-col border-[#E5E7EB] p-5 hover:border-[#2563EB]">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[#2563EB]">
                          {doc.ageLabel || group.shortLabel}
                        </span>
                        <Badge className={verification.className}>{verification.label}</Badge>
                      </div>

                      <h3 className="mt-2 text-base font-semibold text-[#0A0A0A]">{doc.name}</h3>
                      <p className="mt-1.5 line-clamp-3 flex-1 text-xs leading-relaxed text-[#4B5563]">
                        {doc.description}
                      </p>

                      <p className="mt-3 border-t border-[#F3F4F6] pt-2.5 text-[11px] text-neutral-500">
                        {doc.issuingAuthority.split('(')[0].trim()}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <Link to={`/documents/${doc.slug}`} className="flex-1">
                          <Button variant="outline" size="sm" className="w-full">Details</Button>
                        </Link>
                        <Link to={`/whats-needed/${doc.slug}`}>
                          <Button variant="secondary" size="sm" title="Check What's Needed">
                            <ListChecks className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                        <Link to={`/guides/${doc.slug}`} className="flex-1">
                          <Button variant="blue" size="sm" className="w-full">
                            Guide <ArrowRight className="h-3 w-3" />
                          </Button>
                        </Link>
                        {doc.officialApplicationUrl && (
                          <a
                            href={doc.officialApplicationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#D1D5DB] text-[#111827] hover:border-[#2563EB] hover:text-[#2563EB] sm:h-8 sm:w-8"
                            title="Open official portal"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </Card>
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
        title="Government Documents"
        subtitle="All essential Indian documents aligned age-wise with official portal links."
      >
        {content}
      </AppShell>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <PublicNavbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#0A0A0A]">Government Documents by Age</h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            Find every essential document organized by the age when Indian citizens typically need it.
          </p>
        </div>
        {content}
      </main>
      <Footer />
    </div>
  );
}
