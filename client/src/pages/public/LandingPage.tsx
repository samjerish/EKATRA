import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { InstitutionalHeader } from '../../components/layout/AppShell';

const SERVICES = [
  {
    code: '01',
    title: 'Government Document Directory',
    detail:
      'Browse Aadhaar, PAN, Passport, Voter ID, Driving Licence, educational marksheets, and state certificates organized by age group.',
    to: '/documents',
    action: 'Browse Directory',
  },
  {
    code: '02',
    title: 'Application Procedures',
    detail:
      'Follow numbered step-by-step instructions with eligibility criteria, published fees, and direct links to official .gov.in portals.',
    to: '/guides',
    action: 'View Guides',
  },
  {
    code: '03',
    title: "What's Needed Verification",
    detail:
      'Check mandatory and optional supporting proofs against your saved copies before visiting an office or submitting online.',
    to: '/whats-needed',
    action: 'Check Requirements',
  },
  {
    code: '04',
    title: 'My Drive & Lifetime Checklist',
    detail:
      'Maintain a personal document checklist and store encrypted personal copies with automatic 60-day expiry reminders.',
    to: '/register',
    action: 'Create Account',
  },
];

export function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FA] text-[#273444]">
      <InstitutionalHeader />

      <main className="flex-1">
        {/* Institutional Portal Summary Section */}
        <section className="border-b border-[#E8EDF2] bg-white">
          <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#174A7E]">
              Citizen Documentation Assistant
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#12345A] sm:text-[28px]">
              EKATRA — Everything. Together. Simplified.
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#273444] sm:text-[15px]">
              An independent digital documentation portal for Indian citizens. Discover required
              government documents, verify supporting proofs, follow official application procedures,
              and keep personal copies organized in private cloud storage.
            </p>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <Link
                to="/documents"
                className="inline-flex h-10 items-center justify-center rounded border border-[#CBD5E1] bg-white px-5 text-[13px] font-semibold text-[#12345A] transition-colors hover:border-[#12345A] hover:bg-[#F5F7FA]"
              >
                View All Government Documents
              </Link>
              <Link
                to="/register"
                className="inline-flex h-10 items-center justify-center gap-2 rounded bg-[#12345A] px-5 text-[13px] font-semibold text-white transition-colors hover:bg-[#174A7E]"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Core Services Table / Structured List */}
        <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="rounded border border-[#E8EDF2] bg-white">
            <div className="border-b border-[#E8EDF2] bg-[#F5F7FA] px-5 py-3">
              <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#12345A]">
                Available Citizen Services
              </h2>
            </div>
            <div className="divide-y divide-[#E8EDF2]">
              {SERVICES.map((item) => (
                <div
                  key={item.code}
                  className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-4">
                    <span className="mt-0.5 font-mono text-xs font-semibold text-[#174A7E]">
                      {item.code}
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-[#12345A]">{item.title}</h3>
                      <p className="mt-0.5 max-w-2xl text-[13px] leading-relaxed text-[#64748B]">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                  <Link
                    to={item.to}
                    className="inline-flex shrink-0 items-center gap-1 self-start text-xs font-semibold text-[#174A7E] hover:text-[#12345A] hover:underline sm:self-center"
                  >
                    {item.action}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>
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
