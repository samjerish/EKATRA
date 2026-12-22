import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  FileText,
  BookOpen,
  ListChecks,
  HardDrive,
  CheckCircle2,
  Circle,
  Folder,
  ShieldCheck,
} from 'lucide-react';
import { EkatraLogo } from '../../components/brand/EkatraLogo';
import { Button } from '../../components/ui/Button';

const SHOWCASE_SLIDES = [
  {
    id: 'age',
    label: 'Age-Wise Catalog',
    title: 'Documents for Every Age',
    icon: FileText,
    metric: '18 guides',
    rows: [
      { title: 'Birth Certificate', sub: 'At birth · Civil Registration', tag: '0–17 yrs', tone: 'blue' },
      { title: 'Aadhaar & Marksheets', sub: 'Childhood & School records', tag: '0–17 yrs', tone: 'blue' },
      { title: 'PAN & Voter ID (EPIC)', sub: 'Turning 18 essentials', tag: '18–21 yrs', tone: 'dark' },
      { title: 'Passport & Driving Licence', sub: 'Travel & Mobility', tag: '18+ yrs', tone: 'dark' },
    ],
  },
  {
    id: 'guide',
    label: 'Step-by-Step',
    title: 'Passport Application Guide',
    icon: BookOpen,
    metric: '5 steps',
    rows: [
      { title: '1. Register on Passport Seva', sub: 'passportindia.gov.in', tag: 'Done', tone: 'ok' },
      { title: '2. Complete online form', sub: 'Verify preview carefully', tag: 'Done', tone: 'ok' },
      { title: '3. Book PSK appointment', sub: 'Pay official fee online', tag: 'Current', tone: 'blue' },
      { title: '4. Police verification', sub: 'Track with File Number', tag: 'Next', tone: 'muted' },
    ],
  },
  {
    id: 'drive',
    label: 'My Drive',
    title: 'Verified Personal Storage',
    icon: HardDrive,
    metric: 'Screened',
    rows: [
      { title: 'Identity Documents', sub: 'Aadhaar, PAN, Voter ID', tag: '3 files', tone: 'blue' },
      { title: 'Educational Documents', sub: '10th, 12th, Degree PDF', tag: '4 files', tone: 'blue' },
      { title: 'Financial Documents', sub: 'Tax & Salary records', tag: '2 files', tone: 'dark' },
      { title: 'Government Certificates', sub: 'Birth & Domicile copies', tag: '2 files', tone: 'dark' },
    ],
  },
];

function tagClass(tone: string) {
  switch (tone) {
    case 'ok':
      return 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]';
    case 'blue':
      return 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]';
    case 'dark':
      return 'bg-[#111827] text-white border-[#111827]';
    default:
      return 'bg-[#F9FAFB] text-[#6B7280] border-[#E5E7EB]';
  }
}

const FEATURES = [
  {
    icon: FileText,
    title: 'Government Documents',
    desc: 'All essential documents aligned age-wise.',
  },
  {
    icon: ListChecks,
    title: "What's Needed?",
    desc: 'Check required proofs before applying.',
  },
  {
    icon: BookOpen,
    title: 'Application Guides',
    desc: 'Step-by-step official application procedures.',
  },
  {
    icon: HardDrive,
    title: 'My Drive',
    desc: 'Private storage with folders and previews.',
  },
];

export function LandingPage() {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SHOWCASE_SLIDES.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, []);

  const current = SHOWCASE_SLIDES[activeSlide];

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-x-hidden bg-white text-[#0A0A0A] lg:h-screen lg:overflow-hidden">
      {/* Subtle architectural dot background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.3]"
        style={{
          backgroundImage: 'radial-gradient(#CBD5E1 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Big clean EKATRA logo (no top menu) */}
      <header className="relative z-10 mx-auto w-full max-w-7xl px-5 pt-6 sm:px-8 lg:px-10">
        <EkatraLogo size={50} textClassName="text-4xl tracking-[0.03em]" />
      </header>

      {/* Main Content Fitted Cleanly Inside Viewport */}
      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 py-6 sm:px-8 lg:px-10">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column */}
          <div className="lg:col-span-6">
            <h1 className="text-4xl font-extrabold tracking-[-0.035em] text-[#0A0A0A] sm:text-5xl lg:text-[54px] lg:leading-[1.06]">
              Everything.
              <br />
              Together.
              <br />
              <span className="text-[#2563EB]">Simplified.</span>
            </h1>

            <p className="mt-4 max-w-lg text-[15px] leading-[1.6] text-[#4B5563]">
              Discover essential Indian government documents organized by age, check what is
              required before applying, follow official step-by-step guides, and keep personal
              copies organized in My Drive.
            </p>

            <div className="mt-7">
              <Link to="/register">
                <Button
                  variant="blue"
                  size="lg"
                  className="h-13 rounded-lg px-9 text-base font-semibold shadow-[0_8px_24px_-6px_rgba(37,99,235,0.45)] transition-transform hover:-translate-y-0.5"
                >
                  Get Started
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Right Column: Clean Interactive App Showcase (no comparison view) */}
          <div className="lg:col-span-6">
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-2 shadow-[0_20px_50px_-20px_rgba(10,10,10,0.13)]">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-t-lg border-b border-[#E5E7EB] bg-[#F9FAFB] px-4 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E5E7EB]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E5E7EB]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E5E7EB]" />
                  <span className="ml-2 text-[11px] font-medium text-[#6B7280]">ekatra.app</span>
                </div>
                <div className="flex items-center gap-1">
                  {SHOWCASE_SLIDES.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      className={`cursor-pointer rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        idx === activeSlide
                          ? 'bg-[#2563EB] text-white'
                          : 'text-[#4B5563] hover:bg-[#E5E7EB] hover:text-[#0A0A0A]'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div key={current.id} className="animate-[fadeSlide_0.35s_ease-out] p-5">
                <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                      <current.icon className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <p className="text-[10.5px] font-semibold tracking-wider text-[#2563EB] uppercase">
                        {current.label}
                      </p>
                      <h2 className="text-sm font-bold text-[#0A0A0A]">{current.title}</h2>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#1D4ED8]">
                    {current.id === 'drive' && <ShieldCheck className="h-3 w-3" />}
                    {current.metric}
                  </span>
                </div>

                <ul className="mt-2 divide-y divide-[#F3F4F6]">
                  {current.rows.map((row) => {
                    const RowIcon =
                      current.id === 'drive'
                        ? Folder
                        : row.tone === 'ok'
                          ? CheckCircle2
                          : Circle;
                    return (
                      <li key={row.title} className="flex items-center justify-between gap-3 py-2.5">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <RowIcon
                            className={`h-4 w-4 shrink-0 ${
                              row.tone === 'ok' ? 'text-[#059669]' : 'text-[#2563EB]'
                            }`}
                          />
                          <div className="min-w-0">
                            <p className="truncate text-[12.5px] font-semibold text-[#0A0A0A]">
                              {row.title}
                            </p>
                            <p className="truncate text-[11px] text-[#6B7280]">{row.sub}</p>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded border px-2 py-0.5 text-[10.5px] font-semibold ${tagClass(row.tone)}`}
                        >
                          {row.tag}
                        </span>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-4 grid grid-cols-3 gap-2">
                  {SHOWCASE_SLIDES.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      aria-label={`Preview ${s.label}`}
                      className={`h-1 cursor-pointer rounded-full transition-colors ${
                        idx === activeSlide ? 'bg-[#2563EB]' : 'bg-[#E5E7EB]'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Static Informational Feature Cards (non-clickable — do not redirect) */}
        <div className="mt-9 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((item) => (
            <div
              key={item.title}
              className="rounded-lg border border-[#E5E7EB] bg-white p-4"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#EFF6FF] text-[#2563EB]">
                <item.icon className="h-4 w-4" />
              </div>
              <h2 className="mt-3 text-sm font-bold text-[#0A0A0A]">{item.title}</h2>
              <p className="mt-0.5 text-xs leading-relaxed text-[#4B5563]">{item.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
