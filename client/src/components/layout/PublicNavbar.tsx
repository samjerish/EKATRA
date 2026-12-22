import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { EkatraLogo } from '../brand/EkatraLogo';
import { Button } from '../ui/Button';
import { useAuth } from '../../context/AuthContext';

export function PublicNavbar() {
  const { isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="focus:outline-none">
          <EkatraLogo size={28} subtitle />
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          <Link to="/documents" className="text-[13.5px] font-medium text-[#111827] hover:text-[#2563EB]">
            Government Documents
          </Link>
          <Link to="/guides" className="text-[13.5px] font-medium text-[#111827] hover:text-[#2563EB]">
            Application Guides
          </Link>
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {isAuthenticated ? (
            <Link to="/dashboard">
              <Button variant="blue">Open Dashboard</Button>
            </Link>
          ) : (
            <>
              <Link to="/login">
                <Button variant="outline">Sign In</Button>
              </Link>
              <Link to="/register">
                <Button variant="primary">Get Started</Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="rounded-md border border-[#E5E7EB] p-1.5 text-[#111827] hover:bg-[#F9FAFB] md:hidden"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E5E7EB] bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <Link to="/documents" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-[#111827]">
              Government Documents
            </Link>
            <Link to="/guides" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-[#111827]">
              Application Guides
            </Link>
            <div className="flex items-center gap-2 border-t border-[#E5E7EB] pt-3">
              {isAuthenticated ? (
                <Link to="/dashboard" className="flex-1" onClick={() => setMobileOpen(false)}>
                  <Button variant="blue" className="w-full">Open Dashboard</Button>
                </Link>
              ) : (
                <>
                  <Link to="/login" className="flex-1" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" className="w-full">Sign In</Button>
                  </Link>
                  <Link to="/register" className="flex-1" onClick={() => setMobileOpen(false)}>
                    <Button variant="primary" className="w-full">Get Started</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
