import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  FileText,
  BookOpen,
  ListChecks,
  HardDrive,
  CheckCircle2,
  Circle,
  Clock,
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
    id: 'needed',
    label: "What's Needed?",
    title: 'Passport Readiness Check',
    icon: ListChecks,
    metric: '75% ready',
    rows: [
      { title: 'Proof of Address (Aadhaar)', sub: 'Matched from My Drive', tag: 'Available', tone: 'ok' },
      { title: '10th Marksheet (DOB Proof)', sub: 'Matched from My Drive', tag: 'Available', tone: 'ok' },
      { title: 'Address Proof Update', sub: 'Expiring copy detected', tag: 'Needs update', tone: 'warn' },
      { title: 'Annexure (if applicable)', sub: 'Minors / Tatkaal only', tag: 'Optional', tone: 'muted' },
    ],
  },
  {
    id: 'guide',
    label: 'Step-by-Step',
    title: 'Passport Application Guide',
    icon: BookOpen,
    metric: 'Step 3 of 5',
    rows: [
      { title: '1. Register on Passport Seva', sub: 'passportindia.gov.in', tag: 'Done', tone: 'ok' },
      { title: '2. Complete online form', sub: 'Verify preview carefully', tag: 'Done', tone: 'ok' },
      { title: '3. Book PSK appointment', sub: 'Pay official fee online', tag: 'In progress', tone: 'blue' },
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
    case 'warn':
      return 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]';
    case 'blue':
      return 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]';
    case 'dark':
      return 'bg-[#111827] text-white border-[#111827]';
    default:
      return 'bg-[#F9FAFB] text-[#6B7280] border-[#E5E7EB]';
  }
}

export function LandingPage() {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SHOWCASE_SLIDES.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, []);

  const current = SHOWCASE_SLIDES[activeSlide];

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-white text-[#0A0A0A]">
      {/* Subtle architectural dot background for crisp startup depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: 'radial-gradient(#CBD5E1 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Big prominent EKATRA brand mark (no top menu) */}
      <header className="relative z-10 mx-auto w-full max-w-7xl px-5 pt-8 sm:px-8 lg:px-10">
        <Link to="/" className="inline-flex focus:outline-none">
          <EkatraLogo size={54} textClassName="text-4xl tracking-[0.03em]" />
        </Link>
      </header>

      {/* Main Hero & Live Showcase */}
      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 py-10 sm:px-8 lg:px-10">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Column */}
          <div className="lg:col-span-6">
            <h1 className="text-4xl font-extrabold tracking-[-0.035em] text-[#0A0A0A] sm:text-5xl lg:text-[58px] lg:leading-[1.06]">
              Everything.
              <br />
              Together.
              <br />
              <span className="text-[#2563EB]">Simplified.</span>
            </h1>

            <p className="mt-6 max-w-lg text-[16px] leading-[1.65] text-[#4B5563]">
              Discover essential Indian government documents organized by age, check what is
              required before applying, follow official step-by-step guides, and keep personal
              copies organized in My Drive.
            </p>

            <div className="mt-9">
              <Link to="/register">
                <Button
                  variant="blue"
                  size="lg"
                  className="h-14 rounded-lg px-10 text-base font-semibold shadow-[0_8px_24px_-6px_rgba(37,99,235,0.45)] transition-transform hover:-translate-y-0.5"
                >
                  Get Started
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Right Column: Elevated Interactive App Showcase */}
          <div className="lg:col-span-6">
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-2 shadow-[0_24px_60px_-20px_rgba(10,10,10,0.14)]">
              {/* Showcase Window Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-t-lg border-b border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E5E7EB]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E5E7EB]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E5E7EB]" />
                  <span className="ml-2 text-[11px] font-medium text-[#6B7280]">ekatra.app</span>
                </div>
                <div className="flex items-center gap-1">
                  {SHOWCASE_SLIDES.map((s, idx) => {
                    const active = idx === activeSlide;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        className={`cursor-pointer rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          active
                            ? 'bg-[#2563EB] text-white'
                            : 'text-[#4B5563] hover:bg-[#E5E7EB] hover:text-[#0A0A0A]'
                        }`}
                      >
                        {s.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Slide Content */}
              <div
                key={current.id}
                className="animate-[fadeSlide_0.38s_ease-out] p-6"
              >
                <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                      <current.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold tracking-wider text-[#2563EB] uppercase">
                        {current.label}
                      </p>
                      <h2 className="text-base font-bold text-[#0A0A0A]">{current.title}</h2>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-1 text-[11px] font-semibold text-[#1D4ED8]">
                    {current.id === 'drive' && <ShieldCheck className="h-3.5 w-3.5" />}
                    {current.metric}
                  </span>
                </div>

                <ul className="mt-3 divide-y divide-[#F3F4F6]">
                  {current.rows.map((row) => {
                    const RowIcon =
                      current.id === 'drive'
                        ? Folder
                        : row.tone === 'ok'
                          ? CheckCircle2
                          : row.tone === 'warn'
                            ? Clock
                            : Circle;
                    return (
                      <li key={row.title} className="flex items-center justify-between gap-3 py-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <RowIcon
                            className={`h-4 w-4 shrink-0 ${
                              row.tone === 'ok'
                                ? 'text-[#059669]'
                                : row.tone === 'warn'
                                  ? 'text-[#D97706]'
                                  : 'text-[#2563EB]'
                            }`}
                          />
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-semibold text-[#0A0A0A]">
                              {row.title}
                            </p>
                            <p className="truncate text-[11.5px] text-[#6B7280]">{row.sub}</p>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded border px-2.5 py-0.5 text-[10.5px] font-semibold ${tagClass(row.tone)}`}
                        >
                          {row.tag}
                        </span>
                      </li>
                    );
                  })}
                </ul>

                {/* Progress indicator bar */}
                <div className="mt-5 grid grid-cols-4 gap-2">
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

        {/* 4 Core Module Cards */}
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
              className="group flex flex-col justify-between rounded-lg border border-[#E5E7EB] bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-[#2563EB] hover:shadow-[0_10px_28px_-14px_rgba(37,99,235,0.28)]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#EFF6FF] text-[#2563EB]">
                    <item.icon className="h-4.5 w-4.5" />
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-neutral-300 transition-colors group-hover:text-[#2563EB]" />
                </div>
                <h2 className="mt-4 text-sm font-bold text-[#0A0A0A] group-hover:text-[#2563EB]">
                  {item.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">{item.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
