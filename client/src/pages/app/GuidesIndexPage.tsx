import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { BookOpen, Search, ArrowRight, ExternalLink, CalendarCheck } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { Footer } from '../../components/layout/Footer';
import { Card, Badge, Skeleton, EmptyState } from '../../components/ui/Primitives';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { ApplicationGuide, GovernmentDocument } from '../../types';
import { AGE_GROUPS, formatDate } from '../../lib/constants';

export function GuidesIndexPage() {
  const { isAuthenticated } = useAuth();
  const [search, setSearch] = useState('');
  const [selectedAge, setSelectedAge] = useState('all');

  const { data: guides = [], isLoading } = useQuery<ApplicationGuide[]>({
    queryKey: ['guides-index'],
    queryFn: async () => (await api.get('/guides')).data.data,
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
    <div className="space-y-6">
      <Card className="p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search step-by-step application procedures..."
            className="w-full rounded-md border border-[#D1D5DB] bg-white py-2 pr-3 pl-9 text-[13px] text-[#0A0A0A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
          />
        </div>
        <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible">
          <button
            type="button"
            onClick={() => setSelectedAge('all')}
            className={`shrink-0 rounded border px-3 py-1.5 text-xs font-medium ${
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
              className={`shrink-0 rounded border px-3 py-1.5 text-xs font-medium ${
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
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-44 w-full" />)}
        </div>
      ) : grouped.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No guides match your search"
          description="Try a simpler keyword like Passport, PAN, or Aadhaar."
        />
      ) : (
        <div className="space-y-8">
          {grouped.map((group) => (
            <section key={group.id}>
              <h2 className="mb-3 border-b border-[#E5E7EB] pb-2 text-sm font-bold tracking-wide text-[#0A0A0A] uppercase">
                {group.label}
              </h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {group.items.map((g) => {
                  const doc = typeof g.documentId === 'object' ? (g.documentId as GovernmentDocument) : null;
                  const slug = doc?.slug || String(g.documentId);
                  return (
                    <Card key={g._id} className="flex flex-col border-[#E5E7EB] p-5 hover:border-[#2563EB]">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[#2563EB]">
                          {doc?.ageLabel || group.shortLabel}
                        </span>
                        <Badge className="border-[#E5E7EB] bg-[#F9FAFB] text-[#111827]">
                          {g.steps.length} steps
                        </Badge>
                      </div>
                      <h3 className="mt-2.5 text-base font-semibold text-[#0A0A0A]">{g.title}</h3>
                      <p className="mt-1.5 line-clamp-3 flex-1 text-xs leading-relaxed text-[#4B5563]">
                        {g.introduction}
                      </p>
                      {g.lastVerifiedAt && (
                        <p className="mt-3 flex items-center gap-1 text-[11px] text-neutral-500">
                          <CalendarCheck className="h-3 w-3 text-[#2563EB]" />
                          Verified {formatDate(g.lastVerifiedAt)}
                        </p>
                      )}
                      <div className="mt-3.5 flex items-center gap-2 border-t border-[#F3F4F6] pt-3">
                        <Link to={`/guides/${slug}`} className="flex-1">
                          <Button variant="blue" size="sm" className="w-full">
                            Open Procedure <ArrowRight className="h-3 w-3" />
                          </Button>
                        </Link>
                        {g.officialLinks?.[0]?.url && (
                          <a
                            href={g.officialLinks[0].url}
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
        title="Application Guides"
        subtitle="Step-by-step official procedures aligned age-wise."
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
          <h1 className="text-2xl font-bold text-[#0A0A0A]">Application Guides by Age</h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            Structured numbered procedures for essential Indian government documents.
          </p>
        </div>
        {content}
      </main>
      <Footer />
    </div>
  );
}
