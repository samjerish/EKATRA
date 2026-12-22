import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { EkatraLogo } from '../../components/brand/EkatraLogo';

const CAPABILITIES = [
  {
    num: '01',
    title: 'Government Documents',
    desc: 'Aadhaar, PAN, Passport, Voter ID, marksheets and certificates arranged by the age you need them.',
  },
  {
    num: '02',
    title: "What's Needed?",
    desc: 'See which supporting papers are required before you spend a day at an office or portal.',
  },
  {
    num: '03',
    title: 'Application Guides',
    desc: 'Plain step-by-step instructions with published fees and direct links to official .gov.in sites.',
  },
  {
    num: '04',
    title: 'My Drive',
    desc: 'A private folder for your own copies, with expiry dates and timely renewal reminders.',
  },
];

export function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-white text-[#0A0A0A]">
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-6 py-12 text-center">
        {/* Centered Big Brand Mark */}
        <EkatraLogo size={60} textClassName="text-4xl sm:text-5xl font-bold tracking-[0.04em]" />

        {/* Single-line Headline */}
        <h1 className="mt-10 text-2xl font-semibold tracking-[-0.025em] text-[#0A0A0A] sm:text-4xl md:whitespace-nowrap md:text-[44px]">
          Everything. Together. <span className="text-[#1D4ED8]">Simplified.</span>
        </h1>

        {/* Plain, Human Copy */}
        <p className="mt-4 max-w-xl text-[15px] leading-[1.7] text-[#4B5563]">
          Most Indian paperwork is scattered across offices, portals, and old folders.
          Ekatra keeps the documents you need, the steps to get them, and your personal
          copies in one quiet place.
        </p>

        {/* Single Clear Action */}
        <div className="mt-9">
          <Link
            to="/register"
            className="inline-flex h-12 items-center gap-2.5 rounded-md bg-[#1D4ED8] px-8 text-[15px] font-medium text-white transition-colors hover:bg-[#1E40AF]"
          >
            Get Started
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Clean Boxed Overview — non-clickable, minimal borders */}
        <div className="mt-14 grid w-full grid-cols-1 gap-4 text-left sm:grid-cols-2 lg:grid-cols-4">
          {CAPABILITIES.map((item) => (
            <div
              key={item.num}
              className="rounded-md border border-[#E5E7EB] bg-[#FAFAFA] p-5"
            >
              <span className="font-mono text-[11px] font-medium text-[#1D4ED8]">
                {item.num}
              </span>
              <h2 className="mt-2 text-[14px] font-semibold text-[#0A0A0A]">
                {item.title}
              </h2>
              <p className="mt-1.5 text-[12.5px] leading-[1.6] text-[#52525B]">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Small Quiet Meaning Box */}
        <div className="mt-12 rounded-md border border-[#E5E7EB] bg-[#FAFAFA] px-5 py-2.5">
          <p className="text-[12.5px] text-[#3F3F46]">
            <span className="font-semibold text-[#0A0A0A]">Ekatra</span> (एकत्र) — Sanskrit for{' '}
            <em>gathered in one place</em>.
          </p>
        </div>
      </main>
    </div>
  );
}
