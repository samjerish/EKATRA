import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  CheckSquare,
  FileText,
  HardDrive,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  UserCog,
  X,
} from 'lucide-react';
import { EkatraLogo } from '../brand/EkatraLogo';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { API_BASE_URL } from '../../lib/api';

const CITIZEN_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/documents', label: 'Government Documents', icon: FileText },
  { to: '/guides', label: 'Application Guides', icon: BookOpen },
  { to: '/checklist', label: 'My Checklist', icon: CheckSquare },
  { to: '/drive', label: 'My Drive', icon: HardDrive },
  { to: '/notifications', label: 'Notifications', icon: Bell },
];

const PUBLIC_NAV = [
  { to: '/documents', label: 'Government Documents', icon: FileText },
  { to: '/guides', label: 'Application Guides', icon: BookOpen },
];

function resolveAvatarSrc(avatarUrl?: string): string {
  if (!avatarUrl) return '';
  if (avatarUrl.startsWith('http')) return avatarUrl;
  return `${API_BASE_URL.replace(/\/api$/, '')}${avatarUrl}`;
}

export function ProfileAvatarButton({ size = 'h-8 w-8' }: { size?: string }) {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const initials = (user?.fullName || 'U')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const avatarSrc = resolveAvatarSrc(user?.avatarUrl);

  const handleSignOut = async () => {
    setOpen(false);
    await logout();
    toast({ title: 'Signed out', description: 'Your session has been securely ended.' });
    navigate('/');
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="User profile menu"
        aria-expanded={open}
        className={`flex ${size} shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-[#CBD5E1] bg-[#12345A] text-xs font-semibold text-white transition-colors hover:border-[#174A7E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174A7E]`}
      >
        {avatarSrc ? (
          <img src={avatarSrc} alt={user?.fullName || 'Profile'} className="h-full w-full object-cover" />
        ) : (
          initials
        )}
      </button>

      {open && (
        <div className="absolute top-10 right-0 z-50 w-56 rounded border border-[#CBD5E1] bg-white py-1.5 shadow-sm">
          <div className="border-b border-[#E8EDF2] px-3.5 py-2">
            <p className="truncate text-xs font-semibold text-[#12345A]">{user?.fullName}</p>
            <p className="truncate text-[11px] text-[#64748B]">{user?.email}</p>
          </div>
          <Link
            to="/profile"
            onClick={() => setOpen(false)}
            className="flex min-h-[36px] items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#273444] hover:bg-[#F5F7FA]"
          >
            <UserCog className="h-4 w-4 text-[#174A7E]" />
            Citizen Profile
          </Link>
          <Link
            to="/profile?tab=privacy"
            onClick={() => setOpen(false)}
            className="flex min-h-[36px] items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#273444] hover:bg-[#F5F7FA]"
          >
            <Settings className="h-4 w-4 text-[#174A7E]" />
            Settings &amp; Sessions
          </Link>
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              onClick={() => setOpen(false)}
              className="flex min-h-[36px] items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#174A7E] hover:bg-[#F5F7FA]"
            >
              <ShieldCheck className="h-4 w-4" />
              Content Console
            </Link>
          )}
          <div className="my-1 border-t border-[#E8EDF2]" />
          <button
            type="button"
            onClick={handleSignOut}
            className="flex min-h-[36px] w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2]"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}

export function InstitutionalHeader() {
  const { isAuthenticated, user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  const navItems = isAuthenticated ? CITIZEN_NAV : PUBLIC_NAV;

  const desktopNavClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center border-b-2 px-1 py-4 text-[13px] font-medium whitespace-nowrap transition-colors ${
      isActive
        ? 'border-[#12345A] text-[#12345A] font-semibold'
        : 'border-transparent text-[#273444] hover:border-[#CBD5E1] hover:text-[#12345A]'
    }`;

  const mobileNavClass = ({ isActive }: { isActive: boolean }) =>
    `flex min-h-[42px] items-center gap-3 rounded px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#F5F7FA] text-[#12345A] font-semibold border-l-2 border-[#12345A]'
        : 'text-[#273444] hover:bg-[#F5F7FA]'
    }`;

  const handleMobileSignOut = async () => {
    setDrawerOpen(false);
    await logout();
    toast({ title: 'Signed out', description: 'Your session has been securely ended.' });
    navigate('/');
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#E8EDF2] bg-white">
        {/* Institutional Navy Accent Strip */}
        <div className="h-1 w-full bg-[#12345A]" />

        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to={isAuthenticated ? '/dashboard' : '/'} className="py-2.5 shrink-0">
            <EkatraLogo size={28} subtitle />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-5 lg:flex" aria-label="Primary navigation">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} className={desktopNavClass}>
                {item.label}
              </NavLink>
            ))}

            {isAuthenticated ? (
              <div className="ml-2 flex items-center pl-2 border-l border-[#E8EDF2]">
                <ProfileAvatarButton size="h-8 w-8" />
              </div>
            ) : (
              <div className="ml-2 flex items-center gap-2 border-l border-[#E8EDF2] pl-4">
                <Link
                  to="/login"
                  className="rounded border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-medium text-[#12345A] hover:bg-[#F5F7FA]"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="rounded bg-[#12345A] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#174A7E]"
                >
                  Register
                </Link>
              </div>
            )}
          </nav>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 py-2 lg:hidden">
            {isAuthenticated && <ProfileAvatarButton size="h-8 w-8" />}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded border border-[#CBD5E1] text-[#12345A] hover:bg-[#F5F7FA]"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <div
        className={`fixed inset-0 z-50 flex justify-end lg:hidden transition-opacity duration-150 ${
          drawerOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!drawerOpen}
      >
        <div className="fixed inset-0 bg-[#12345A]/30" onClick={() => setDrawerOpen(false)} />
        <aside
          className={`relative z-10 flex h-full w-[min(82vw,300px)] flex-col bg-white border-l border-[#E8EDF2] transition-transform duration-150 ${
            drawerOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between border-b border-[#E8EDF2] px-4 py-3">
            <EkatraLogo size={24} subtitle />
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="flex h-8 w-8 items-center justify-center rounded text-[#64748B] hover:bg-[#F5F7FA]"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setDrawerOpen(false)}
                className={mobileNavClass}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            ))}

            {isAuthenticated && (
              <NavLink
                to="/profile"
                onClick={() => setDrawerOpen(false)}
                className={mobileNavClass}
              >
                <UserCog className="h-4 w-4 shrink-0" />
                <span>Profile &amp; Settings</span>
              </NavLink>
            )}

            {user?.role === 'admin' && (
              <NavLink
                to="/admin"
                onClick={() => setDrawerOpen(false)}
                className={mobileNavClass}
              >
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>Content Console</span>
              </NavLink>
            )}
          </nav>

          <div className="border-t border-[#E8EDF2] p-3 safe-pb">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={handleMobileSignOut}
                className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2]"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setDrawerOpen(false)}
                  className="flex min-h-[40px] items-center justify-center rounded border border-[#CBD5E1] bg-white text-xs font-medium text-[#12345A]"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setDrawerOpen(false)}
                  className="flex min-h-[40px] items-center justify-center rounded bg-[#12345A] text-xs font-medium text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}

export function AppShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FA] text-[#273444]">
      <InstitutionalHeader />

      {/* Page Title Bar */}
      <div className="border-b border-[#E8EDF2] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="min-w-0">
            <h1 className="break-words text-lg font-bold tracking-tight text-[#12345A] sm:text-xl">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-0.5 break-words text-xs text-[#64748B] sm:text-[13px]">{subtitle}</p>
            )}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2 sm:shrink-0">{actions}</div>}
        </div>
      </div>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
        {children}
      </main>

      <footer className="border-t border-[#E8EDF2] bg-white px-4 py-3.5 text-xs text-[#64748B] sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <span>
            <strong className="font-semibold text-[#12345A]">EKATRA</strong> — Independent Citizen
            Documentation Portal.
          </span>
          <span>Verify final fees, forms, and rules on official .gov.in portals.</span>
        </div>
      </footer>
    </div>
  );
}
