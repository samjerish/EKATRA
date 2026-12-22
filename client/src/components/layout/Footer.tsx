import { Link } from 'react-router-dom';
import { EkatraLogo } from '../brand/EkatraLogo';

export function Footer() {
  return (
    <footer className="border-t border-[#E5E7EB] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <EkatraLogo size={24} subtitle />
            <p className="mt-2 text-xs text-[#4B5563]">
              Independent citizen documentation assistant. Always verify fees and rules on official .gov.in portals.
            </p>
          </div>
          <nav className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#111827]">
            <Link to="/documents" className="hover:text-[#2563EB]">Government Documents</Link>
            <Link to="/guides" className="hover:text-[#2563EB]">Application Guides</Link>
            <Link to="/whats-needed" className="hover:text-[#2563EB]">What's Needed</Link>
            <Link to="/login" className="hover:text-[#2563EB]">Sign In</Link>
          </nav>
        </div>
        <p className="mt-6 border-t border-[#F3F4F6] pt-4 text-[11px] text-neutral-500">
          © {new Date().getFullYear()} EKATRA — Everything. Together. Simplified.
        </p>
      </div>
    </footer>
  );
}
