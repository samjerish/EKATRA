import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, FileText, BookOpen, ListChecks, HardDrive } from 'lucide-react';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { Footer } from '../../components/layout/Footer';
import { Button } from '../../components/ui/Button';
import { api } from '../../lib/api';
import { GovernmentDocument } from '../../types';
import { AGE_GROUPS } from '../../lib/constants';

export function LandingPage() {
  const { data: documents = [] } = useQuery<GovernmentDocument[]>({
    queryKey: ['landing-documents'],
    queryFn: async () => (await api.get('/documents', { params: { limit: 100 } })).data.data,
  });

  const grouped = AGE_GROUPS.map((group) => ({
    ...group,
    docs: documents.filter((d) => (d.ageGroup || '18_plus') === group.id),
  })).filter((g) => g.docs.length > 0);

  return (
    <div className="min-h-screen bg-white text-[#0A0A0A]">
      <PublicNavbar />

      {/* Clean Hero Section — no notch, no clutter */}
      <section className="border-b border-[#E5E7EB] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="text-4xl font-bold tracking-tight text-[#0A0A0A] sm:text-5xl">
              Everything. Together. Simplified.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#4B5563]">
              Discover essential Indian government documents organized by age, check what is
              required before applying, follow official step-by-step guides, and keep personal
              copies organized in My Drive.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to="/register">
                <Button variant="blue" size="lg">
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/documents">
                <Button variant="outline" size="lg">
                  Explore Documents
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="ghost" size="lg">
                  Sign In
                </Button>
              </Link>
            </div>
          </div>

          {/* 4 Simple Tool Links */}
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: FileText,
                title: 'Government Documents',
                desc: 'All essential documents aligned age-wise.',
                to: '/documents',
              },
              {
                icon: ListChecks,
                title: "What's Needed?",
                desc: 'Compare required proofs against My Drive.',
                to: '/whats-needed',
              },
              {
                icon: BookOpen,
                title: 'Application Guides',
                desc: 'Step-by-step official application procedures.',
                to: '/guides',
              },
              {
                icon: HardDrive,
                title: 'My Drive',
                desc: 'Private storage with folders and previews.',
                to: '/drive',
              },
            ].map((item) => (
              <Link
                key={item.title}
                to={item.to}
                className="group rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-5 transition-colors hover:border-[#2563EB] hover:bg-white"
              >
                <item.icon className="h-5 w-5 text-[#2563EB]" />
                <h2 className="mt-3 text-sm font-semibold text-[#0A0A0A] group-hover:text-[#2563EB]">
                  {item.title}
                </h2>
                <p className="mt-1 text-xs text-[#4B5563]">{item.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Age-Wise Documents Directory Preview */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E7EB] pb-4">
          <div>
            <h2 className="text-xl font-bold text-[#0A0A0A]">Government Documents by Age</h2>
            <p className="mt-1 text-sm text-[#4B5563]">
              Every essential document grouped by the stage of life when you need it.
            </p>
          </div>
          <Link to="/documents" className="text-sm font-medium text-[#2563EB] hover:underline">
            Search full directory →
          </Link>
        </div>

        <div className="mt-8 space-y-10">
          {grouped.map((group) => (
            <div key={group.id}>
              <h3 className="mb-3 text-sm font-bold tracking-wide text-[#0A0A0A] uppercase">
                {group.label}
              </h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {group.docs.map((doc) => (
                  <div
                    key={doc._id}
                    className="flex flex-col justify-between rounded-md border border-[#E5E7EB] bg-white p-4 hover:border-[#2563EB]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/documents/${doc.slug}`}
                          className="text-sm font-semibold text-[#0A0A0A] hover:text-[#2563EB]"
                        >
                          {doc.name}
                        </Link>
                        {doc.officialApplicationUrl && (
                          <a
                            href={doc.officialApplicationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="shrink-0 text-neutral-400 hover:text-[#2563EB]"
                            title="Open official portal"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                      <p className="mt-1 text-[11px] font-medium text-[#2563EB]">
                        {doc.ageLabel || group.shortLabel}
                      </p>
                      <p className="mt-1.5 line-clamp-2 text-xs text-[#4B5563]">
                        {doc.description}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center gap-3 border-t border-[#F3F4F6] pt-2.5 text-xs font-medium">
                      <Link to={`/guides/${doc.slug}`} className="text-[#2563EB] hover:underline">
                        Application Guide
                      </Link>
                      <Link to={`/documents/${doc.slug}`} className="text-[#111827] hover:underline">
                        Details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}
