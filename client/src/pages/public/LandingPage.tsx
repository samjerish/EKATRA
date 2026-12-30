import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ExternalLink, FileText, Info, RefreshCw } from 'lucide-react';
import { InstitutionalHeader } from '../../components/layout/AppShell';
import { IndiaCivicVisual } from '../../components/brand/IndiaCivicVisual';
import { api, isStaticPreviewWithoutApi } from '../../lib/api';
import { STATIC_DOCUMENTS } from '../../data/staticCatalog';
import { GovernmentDocument } from '../../types';
import { formatDate } from '../../lib/constants';

const REASONS = [
  {
    code: '01',
    heading: 'Clear Eligibility & Official Procedures',
    text: 'Indian government documentation rules, fees, and portals are spread across central and state websites. EKATRA brings verified eligibility criteria and numbered step-by-step procedures together in plain language.',
  },
  {
    code: '02',
    heading: 'Preparedness Before Visiting an Office',
    text: 'Citizens frequently lose days at facilitation centres due to missing supporting proofs. EKATRA lets you verify mandatory and optional documents before you apply.',
  },
  {
    code: '03',
    heading: 'Lifetime Tracking & Private Document Storage',
    text: 'From birth and school certificates to passports, PAN, and property records, EKATRA provides a personal checklist, private cloud storage localized only to your account, and timely renewal reminders.',
  },
];

const OFFICIAL_PORTALS = [
  { label: 'UIDAI (Aadhaar Services)', url: 'https://uidai.gov.in/' },
  { label: 'Passport Seva (MEA)', url: 'https://www.passportindia.gov.in/' },
  { label: 'Income Tax e-Filing (PAN)', url: 'https://www.incometax.gov.in/' },
  { label: 'Voters’ Service Portal (ECI)', url: 'https://voters.eci.gov.in/' },
  { label: 'Parivahan Sewa (Transport)', url: 'https://parivahan.gov.in/' },
  { label: 'National Portal of India', url: 'https://www.india.gov.in/' },
];

export function LandingPage() {
  const { data: documents = [] } = useQuery<GovernmentDocument[]>({
    queryKey: ['landing-documents'],
    queryFn: async () => {
      if (isStaticPreviewWithoutApi()) return STATIC_DOCUMENTS;
      try {
        return (await api.get('/documents', { params: { limit: '100' } })).data.data;
      } catch {
        return STATIC_DOCUMENTS;
      }
    },
  });

  const recentlyVerified = [...documents]
    .filter((d) => Boolean(d.lastVerifiedAt))
    .sort((a, b) => {
      const ta = new Date(a.lastVerifiedAt || 0).getTime();
      const tb = new Date(b.lastVerifiedAt || 0).getTime();
      return tb - ta;
    })
    .slice(0, 4);

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FA] text-[#273444]">
      <InstitutionalHeader />

      <main id="main-content" className="flex-1">
        {/* Government-Style Citizen Notice Strip */}
        <div className="border-b border-[#E2E8F0] bg-[#FFFBEB] px-4 py-2 text-xs text-[#92400E] sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl items-center gap-2">
            <Info className="h-3.5 w-3.5 shrink-0 text-[#B45309]" />
            <span>
              <strong>Citizen Advisory:</strong> EKATRA is an independent documentation guide.
              Always verify final fees and submit applications directly on official{' '}
              <strong>.gov.in</strong> portals.
            </span>
          </div>
        </div>

        {/* Portal Hero Banner */}
        <section className="border-b border-[#CBD5E1] bg-white">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#174A7E]">
                Citizen Documentation Assistant · भारत नागरिक सहायता
              </p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#12345A] sm:text-[30px]">
                EKATRA — Everything. Together. Simplified.
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#273444] sm:text-[15px]">
                An independent digital documentation portal for Indian citizens. Discover required
                government documents, verify supporting proofs, follow official application
                procedures, and keep personal copies organized in private cloud storage.
              </p>

              <div className="mt-4 inline-flex items-center gap-2 rounded border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1.5 text-xs font-medium text-[#12345A]">
                <RefreshCw className="h-3.5 w-3.5 shrink-0 text-[#174A7E]" />
                <span>
                  Updated whenever official government proof requirements or fees change.
                </span>
              </div>

              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  to="/documents"
                  className="inline-flex h-10.5 items-center justify-center gap-2 rounded border border-[#12345A] bg-white px-5 text-[13px] font-semibold text-[#12345A] transition-colors hover:bg-[#F5F7FA]"
                >
                  <FileText className="h-4 w-4 text-[#174A7E]" />
                  Government Documents
                </Link>
                <Link
                  to="/register"
                  className="inline-flex h-10.5 items-center justify-center gap-2 rounded border border-[#12345A] bg-[#12345A] px-5 text-[13px] font-semibold text-white transition-colors hover:bg-[#174A7E]"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Right-Side Indian Civic Visual & Emblem */}
            <div className="flex justify-center lg:col-span-5 lg:justify-end">
              <IndiaCivicVisual />
            </div>
          </div>
        </section>

        {/* Why EKATRA Was Developed + Official Portals Directory */}
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="mb-3 flex items-center justify-between border-b border-[#CBD5E1] pb-2">
                <h2 className="text-xs font-bold uppercase tracking-[0.06em] text-[#12345A]">
                  Why EKATRA Was Developed
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {REASONS.map((item) => (
                  <div
                    key={item.code}
                    className="flex flex-col justify-between rounded border border-[#CBD5E1] border-t-2 border-t-[#12345A] bg-white p-5"
                  >
                    <div>
                      <span className="font-mono text-xs font-bold text-[#174A7E]">
                        {item.code}
                      </span>
                      <h3 className="mt-2 text-sm font-bold text-[#12345A]">{item.heading}</h3>
                      <p className="mt-2 text-[13px] leading-relaxed text-[#475569]">
                        {item.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Classic Indian Government Portal Quick Links & Proof Updates */}
            <aside className="space-y-5 lg:col-span-4">
              {recentlyVerified.length > 0 && (
                <div className="rounded border border-[#CBD5E1] bg-white">
                  <div className="flex items-center justify-between border-b border-[#CBD5E1] bg-[#F1F5F9] px-4 py-2.5">
                    <h2 className="text-xs font-bold uppercase tracking-[0.06em] text-[#12345A]">
                      Proof &amp; Requirement Updates
                    </h2>
                    <RefreshCw className="h-3.5 w-3.5 text-[#174A7E]" />
                  </div>
                  <p className="border-b border-[#E8EDF2] px-4 py-2 text-[11px] leading-relaxed text-[#475569]">
                    Supporting document lists and fees are updated when government rules change.
                  </p>
                  <ul className="divide-y divide-[#E8EDF2]">
                    {recentlyVerified.map((doc) => (
                      <li key={doc._id}>
                        <Link
                          to={`/documents/${doc.slug}`}
                          className="flex items-center justify-between gap-2 px-4 py-2.5 text-xs hover:bg-[#F5F7FA]"
                        >
                          <span className="font-semibold text-[#12345A]">{doc.name}</span>
                          <span className="shrink-0 text-[11px] text-[#64748B]">
                            Verified {formatDate(doc.lastVerifiedAt)}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="rounded border border-[#CBD5E1] bg-white">
                <div className="border-b border-[#CBD5E1] bg-[#12345A] px-4 py-2.5">
                  <h2 className="text-xs font-bold uppercase tracking-[0.06em] text-white">
                    Official .gov.in Portals
                  </h2>
                </div>
                <ul className="divide-y divide-[#E8EDF2]">
                  {OFFICIAL_PORTALS.map((portal) => (
                    <li key={portal.url}>
                      <a
                        href={portal.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between px-4 py-2.5 text-xs font-medium text-[#12345A] hover:bg-[#F5F7FA] hover:text-[#174A7E]"
                      >
                        <span>{portal.label}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </section>
      </main>

      {/* GIGW-Inspired Institutional Navy Footer */}
      <footer className="border-t-4 border-t-[#FF9933] bg-[#12345A] text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-7 text-xs sm:grid-cols-3 sm:px-6 lg:px-8">
          <div>
            <p className="font-bold tracking-wide">EKATRA · एकत्र</p>
            <p className="mt-1.5 leading-relaxed text-white/80">
              Everything. Together. Simplified. An independent citizen documentation portal for
              India.
            </p>
          </div>
          <div>
            <p className="font-semibold text-white">Quick Links</p>
            <ul className="mt-1.5 space-y-1 text-white/80">
              <li>
                <Link to="/documents" className="hover:underline">
                  Government Documents
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:underline">
                  Citizen Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:underline">
                  Create @ekatra.com Account
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-white">Data Privacy &amp; Notice</p>
            <p className="mt-1.5 leading-relaxed text-white/80">
              All uploaded documents are localized strictly to your account. EKATRA never issues
              government documents.
            </p>
          </div>
        </div>
        <div className="border-t border-white/15 bg-[#0E2947] px-4 py-2.5 text-center text-[11px] text-white/75 sm:px-6 lg:px-8">
          EKATRA Citizen Portal · Always verify final rules and fees on official .gov.in portals.
        </div>
      </footer>
    </div>
  );
}
