import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, FileText } from 'lucide-react';
import { InstitutionalHeader } from '../../components/layout/AppShell';
import { EkatraLogo } from '../../components/brand/EkatraLogo';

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

export function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FA] text-[#273444]">
      <InstitutionalHeader />

      <main className="flex-1">
        {/* Institutional Portal Summary & Right-Side Logo Emblem */}
        <section className="border-b border-[#E8EDF2] bg-white">
          <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 sm:py-12 md:grid-cols-12 lg:px-8">
            <div className="md:col-span-8">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#174A7E]">
                Citizen Documentation Assistant
              </p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#12345A] sm:text-[28px]">
                EKATRA — Everything. Together. Simplified.
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#273444] sm:text-[15px]">
                An independent digital documentation portal for Indian citizens. Discover required
                government documents, verify supporting proofs, follow official application
                procedures, and keep personal copies organized in private cloud storage.
              </p>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  to="/documents"
                  className="inline-flex h-10.5 items-center justify-center gap-2 rounded border border-[#12345A] bg-white px-4.5 text-[13px] font-semibold text-[#12345A] transition-colors hover:bg-[#F5F7FA]"
                >
                  <FileText className="h-4 w-4 text-[#174A7E]" />
                  Government Documents
                </Link>
                <Link
                  to="/guides"
                  className="inline-flex h-10.5 items-center justify-center gap-2 rounded border border-[#174A7E] bg-[#174A7E] px-4.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#12345A]"
                >
                  <BookOpen className="h-4 w-4" />
                  Application Guides
                </Link>
                <Link
                  to="/register"
                  className="inline-flex h-10.5 items-center justify-center gap-2 rounded border border-[#12345A] bg-[#12345A] px-5 text-[13px] font-semibold text-white transition-colors hover:bg-[#0E2947]"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Right-Side Logo & Name Below (Desktop only) */}
            <div className="hidden md:col-span-4 md:flex md:justify-end">
              <div className="flex w-full max-w-[240px] flex-col items-center justify-center rounded border border-[#E8EDF2] bg-[#F5F7FA] px-6 py-8 text-center">
                <EkatraLogo size={64} showText={false} />
                <span className="mt-4 text-xl font-bold tracking-[0.06em] text-[#12345A]">
                  EKATRA
                </span>
                <span className="mt-1 text-xs font-medium text-[#64748B]">
                  Everything. Together. Simplified.
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Why EKATRA Was Developed — 3 Side-by-Side Square Boxes */}
        <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.06em] text-[#12345A]">
            Why EKATRA Was Developed
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {REASONS.map((item) => (
              <div
                key={item.code}
                className="flex flex-col justify-between rounded border border-[#E8EDF2] bg-white p-5"
              >
                <div>
                  <span className="font-mono text-xs font-bold text-[#174A7E]">
                    {item.code}
                  </span>
                  <h3 className="mt-2.5 text-sm font-bold text-[#12345A]">{item.heading}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#64748B]">
                    {item.text}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-4 text-xs leading-relaxed text-[#64748B]">
            <strong>Notice:</strong> EKATRA is an independent citizen documentation assistant and is
            not affiliated with any government ministry. All documents you upload are localized
            strictly to your account and cannot be accessed without your credentials.
          </p>
        </section>
      </main>

      <footer className="border-t border-[#E8EDF2] bg-white px-4 py-4 text-xs text-[#64748B] sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2">
          <span>EKATRA — Everything. Together. Simplified.</span>
          <span>Always confirm final fees and forms on official .gov.in portals.</span>
        </div>
      </footer>
    </div>
  );
}
