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
  Clock,
  Folder,
} from 'lucide-react';
import { EkatraLogo } from '../../components/brand/EkatraLogo';
import { Button } from '../../components/ui/Button';

const SHOWCASE_SLIDES = [
  {
    id: 'age',
    label: 'Documents by Age',
    icon: FileText,
    heading: 'Organized for every age',
    rows: [
      { title: 'Birth Certificate', sub: '0+ years · Civil Registration', tag: '0–17 yrs', tone: 'blue' },
      { title: 'Aadhaar & Marksheets', sub: 'Childhood & School', tag: '0–17 yrs', tone: 'blue' },
      { title: 'PAN & Voter ID (EPIC)', sub: 'Turning 18 essentials', tag: '18–21 yrs', tone: 'dark' },
      { title: 'Passport & Driving Licence', sub: 'Travel & Mobility', tag: '18+ yrs', tone: 'dark' },
    ],
  },
  {
    id: 'needed',
    label: "What's Needed?",
    icon: ListChecks,
    heading: 'Passport readiness check',
    rows: [
      { title: 'Proof of Address (Aadhaar)', sub: 'Matched from My Drive', tag: 'Available', tone: 'ok' },
      { title: '10th Marksheet (DOB Proof)', sub: 'Matched from My Drive', tag: 'Available', tone: 'ok' },
      { title: 'Present Address Update', sub: 'Expiring / outdated copy', tag: 'Needs update', tone: 'warn' },
      { title: 'Annexure (if applicable)', sub: 'Minors / Tatkaal only', tag: 'Optional', tone: 'muted' },
    ],
  },
  {
    id: 'guide',
    label: 'Step-by-Step Guide',
    icon: BookOpen,
    heading: 'How to apply for Passport',
    rows: [
      { title: '1. Register on Passport Seva', sub: 'passportindia.gov.in', tag: 'Done', tone: 'ok' },
      { title: '2. Fill online application', sub: 'Review preview carefully', tag: 'Done', tone: 'ok' },
      { title: '3. Book PSK appointment', sub: 'Pay official fee online', tag: 'Current', tone: 'blue' },
      { title: '4. Police verification', sub: 'Track with 15-char File No.', tag: 'Next', tone: 'muted' },
    ],
  },
  {
    id: 'drive',
    label: 'My Drive',
    icon: HardDrive,
    heading: 'Private document folders',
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
      return 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]';
    case 'warn':
      return 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]';
    case 'blue':
      return 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]';
    case 'dark':
      return 'bg-[#F3F4F6] text-[#0A0A0A] border-[#D1D5DB]';
    default:
      return 'bg-[#F9FAFB] text-[#6B7280] border-[#E5E7EB]';
  }
}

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
    <div className="flex min-h-screen flex-col justify-between bg-white text-[#0A0A0A]">
      {/* Minimal corner brand mark only — no top menu */}
      <div className="mx-auto w-full max-w-7xl px-4 pt-7 sm:px-6 lg:px-8">
        <Link to="/" className="inline-flex focus:outline-none">
          <EkatraLogo size={30} />
        </Link>
      </div>

      {/* Main Centered Hero + Showcase */}
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left: Core Value & CTAs */}
          <div className="lg:col-span-7">
            <h1 className="text-4xl font-bold tracking-tight text-[#0A0A0A] sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
              Everything. Together. Simplified.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4B5563]">
              Discover essential Indian government documents organized by age, check what is
              required before applying, follow official step-by-step guides, and keep personal
              copies organized in My Drive.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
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

          {/* Right: Animated Live Showcase Panel */}
          <div className="lg:col-span-5">
            <div className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-4">
              {/* Switcher tabs */}
              <div className="mb-3 grid grid-cols-4 gap-1.5">
                {SHOWCASE_SLIDES.map((s, idx) => {
                  const Icon = s.icon;
                  const active = idx === activeSlide;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      className={`flex items-center justify-center gap-1 rounded-md border px-2 py-1.5 text-[11px] font-medium transition-all cursor-pointer ${
                        active
                          ? 'border-[#2563EB] bg-[#2563EB] text-white'
                          : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:border-[#2563EB] hover:text-[#2563EB]'
                      }`}
                      title={s.label}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                    </button>
                  );
                })}
              </div>

              {/* Active preview card with clean transition */}
              <div
                key={current.id}
                className="animate-[fadeSlide_0.35s_ease-out] rounded-md border border-[#E5E7EB] bg-white p-5"
              >
                <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-3">
                  <div>
                    <p className="text-[11px] font-semibold tracking-wider text-[#2563EB] uppercase">
                      {current.label}
                    </p>
                    <h2 className="mt-0.5 text-sm font-bold text-[#0A0A0A]">
                      {current.heading}
                    </h2>
                  </div>
                  <current.icon className="h-4.5 w-4.5 text-[#0A0A0A]" />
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
                      <li key={row.title} className="flex items-center justify-between gap-3 py-2.5">
                        <div className="flex min-w-0 items-center gap-2.5">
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
                            <p className="truncate text-xs font-semibold text-[#0A0A0A]">
                              {row.title}
                            </p>
                            <p className="truncate text-[11px] text-[#6B7280]">{row.sub}</p>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded border px-2 py-0.5 text-[10.5px] font-medium ${tagClass(row.tone)}`}
                        >
                          {row.tag}
                        </span>
                      </li>
                    );
                  })}
                </ul>

                {/* Progress dots */}
                <div className="mt-4 flex items-center justify-center gap-1.5">
                  {SHOWCASE_SLIDES.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      aria-label={`Show ${s.label} preview`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        idx === activeSlide ? 'w-6 bg-[#2563EB]' : 'w-1.5 bg-[#D1D5DB]'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Core Module Cards */}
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
              className="group rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-5 transition-all hover:border-[#2563EB] hover:bg-white"
            >
              <item.icon className="h-5 w-5 text-[#2563EB]" />
              <h2 className="mt-3 text-sm font-semibold text-[#0A0A0A] group-hover:text-[#2563EB]">
                {item.title}
              </h2>
              <p className="mt-1 text-xs text-[#4B5563]">{item.desc}</p>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
