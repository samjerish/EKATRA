import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { BookOpen, Search, ExternalLink } from 'lucide-react';
import { AppShell, InstitutionalHeader } from '../../components/layout/AppShell';
import { Skeleton, EmptyState } from '../../components/ui/Primitives';
import { useAuth } from '../../context/AuthContext';
import { api, isStaticPreviewWithoutApi } from '../../lib/api';
import { STATIC_GUIDES } from '../../data/staticCatalog';
import { ApplicationGuide, GovernmentDocument } from '../../types';
import { AGE_GROUPS, formatDate } from '../../lib/constants';

export function GuidesIndexPage() {
  const { isAuthenticated } = useAuth();
  const [search, setSearch] = useState('');
  const [selectedAge, setSelectedAge] = useState('all');

  const { data: guides = [], isLoading } = useQuery<ApplicationGuide[]>({
    queryKey: ['guides-index'],
    queryFn: async () => {
      if (isStaticPreviewWithoutApi()) return STATIC_GUIDES;
      try {
        return (await api.get('/guides')).data.data;
      } catch {
        return STATIC_GUIDES;
      }
    },
  });

  const filtered = guides.filter((g) => {
    const doc = typeof g.documentId === 'object' ? (g.documentId as GovernmentDocument) : null;
    if (selectedAge !== 'all' && (doc?.ageGroup || '18_plus') !== selectedAge) return false;
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      g.title.toLowerCase().includes(q) ||
      g.introduction.toLowerCase().includes(q) ||
      (doc?.name.toLowerCase().includes(q) ?? false)
    );
  });

  const grouped = AGE_GROUPS.filter((g) => selectedAge === 'all' || g.id === selectedAge)
    .map((group) => ({
      ...group,
      items: filtered
        .filter((g) => {
          const doc = typeof g.documentId === 'object' ? (g.documentId as GovernmentDocument) : null;
          return (doc?.ageGroup || '18_plus') === group.id;
        })
        .sort((a, b) => {
          const da = typeof a.documentId === 'object' ? (a.documentId as GovernmentDocument) : null;
          const db = typeof b.documentId === 'object' ? (b.documentId as GovernmentDocument) : null;
          return (da?.ageSortOrder ?? 99) - (db?.ageSortOrder ?? 99);
        }),
    }))
    .filter((g) => g.items.length > 0);

  const content = (
    <div className="space-y-5">
      <section className="rounded border border-[#E8EDF2] bg-white p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search application procedures (e.g., Passport, PAN, Aadhaar, Voter ID)..."
            className="w-full rounded border border-[#CBD5E1] bg-white py-2 pr-3 pl-9 text-[13px] text-[#273444] placeholder:text-[#94A3B8] focus:border-[#174A7E] focus:outline-none focus:ring-2 focus:ring-[#174A7E]/15"
          />
        </div>
        <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible">
          <button
            type="button"
            onClick={() => setSelectedAge('all')}
            className={`shrink-0 rounded border px-3 py-1.5 text-xs font-medium ${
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
              className={`shrink-0 rounded border px-3 py-1.5 text-xs font-medium ${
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
        <Skeleton className="h-64 w-full" />
      ) : grouped.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No guides match your search"
          description="Try a simpler keyword like Passport, PAN, or Aadhaar."
        />
      ) : (
        <div className="space-y-6">
          {grouped.map((group) => (
            <section key={group.id} className="rounded border border-[#E8EDF2] bg-white">
              <div className="border-b border-[#E8EDF2] bg-[#F5F7FA] px-4 py-2.5 sm:px-5">
                <h2 className="text-xs font-bold uppercase tracking-[0.06em] text-[#12345A]">
                  {group.label}
                </h2>
              </div>
              <div className="divide-y divide-[#E8EDF2]">
                {group.items.map((g) => {
                  const doc = typeof g.documentId === 'object' ? (g.documentId as GovernmentDocument) : null;
                  const slug = doc?.slug || String(g.documentId);
                  const primaryLink = g.officialLinks?.find((l) => l.isPrimary) || g.officialLinks?.[0];
                  return (
                    <div
                      key={g._id}
                      className="flex flex-col justify-between gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:px-5 hover:bg-[#F5F7FA]"
                    >
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/guides/${slug}`}
                          className="text-sm font-semibold text-[#12345A] hover:text-[#174A7E] hover:underline"
                        >
                          {g.title}
                        </Link>
                        <p className="mt-0.5 line-clamp-2 text-xs text-[#64748B]">{g.introduction}</p>
                        <p className="mt-1 text-[11px] text-[#64748B]">
                          {g.steps.length} steps
                          {g.lastVerifiedAt ? ` · Verified ${formatDate(g.lastVerifiedAt)}` : ''}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-2 text-xs">
                        <Link
                          to={`/guides/${slug}`}
                          className="inline-flex items-center rounded border border-[#174A7E] bg-[#174A7E] px-3 py-1.5 font-semibold text-white hover:bg-[#12345A]"
                        >
                          Open Procedure →
                        </Link>
                        {primaryLink && (
                          <a
                            href={primaryLink.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded border border-[#CBD5E1] bg-white px-3 py-1.5 font-semibold text-[#12345A] hover:border-[#12345A] hover:bg-[#F5F7FA]"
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
        title="Application Guides"
        subtitle="Step-by-step official citizen application procedures"
      >
        {content}
      </AppShell>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FA] text-[#273444]">
      <InstitutionalHeader />
      <div className="border-b border-[#E8EDF2] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <h1 className="text-lg font-bold text-[#12345A] sm:text-xl">Application Guides</h1>
          <p className="mt-0.5 text-xs text-[#64748B] sm:text-[13px]">
            Step-by-step official citizen application procedures
          </p>
        </div>
      </div>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">{content}</main>
    </div>
  );
}
