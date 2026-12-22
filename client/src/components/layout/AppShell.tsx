import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  CheckSquare,
  HardDrive,
  Bell,
  UserCog,
  Settings,
  LogOut,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react';
import { EkatraLogo } from '../brand/EkatraLogo';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { API_BASE_URL } from '../../lib/api';

const MAIN_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/documents', label: 'Government Documents', icon: FileText },
  { to: '/checklist', label: 'My Checklist', icon: CheckSquare },
  { to: '/drive', label: 'My Drive', icon: HardDrive },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/profile', label: 'Profile & Settings', icon: UserCog },
];

const BOTTOM_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/documents', label: 'Documents', icon: FileText },
  { to: '/checklist', label: 'Checklist', icon: CheckSquare },
  { to: '/drive', label: 'My Drive', icon: HardDrive },
];

function resolveAvatarSrc(avatarUrl?: string): string {
  if (!avatarUrl) return '';
  if (avatarUrl.startsWith('http')) return avatarUrl;
  return `${API_BASE_URL.replace(/\/api$/, '')}${avatarUrl}`;
}

export function ProfileAvatarButton({
  size = 'h-9 w-9',
}: {
  size?: string;
}) {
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
        aria-label="Open profile menu"
        aria-expanded={open}
        className={`flex ${size} shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-[#CBD5E1] bg-[#0A0A0A] text-xs font-semibold text-white transition-all hover:border-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]`}
      >
        {avatarSrc ? (
          <img src={avatarSrc} alt={user?.fullName || 'Profile'} className="h-full w-full object-cover" />
        ) : (
          initials
        )}
      </button>

      {open && (
        <div className="absolute top-11 right-0 z-50 w-56 rounded-md border border-[#E5E7EB] bg-white py-1.5 shadow-lg">
          <div className="border-b border-[#F3F4F6] px-3.5 py-2">
            <p className="truncate text-xs font-semibold text-[#0A0A0A]">{user?.fullName}</p>
            <p className="truncate text-[11px] text-[#6B7280]">{user?.email}</p>
          </div>
          <Link
            to="/settings"
            onClick={() => setOpen(false)}
            className="flex min-h-[38px] items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#111827] hover:bg-[#F3F4F6]"
          >
            <Settings className="h-4 w-4 text-[#1D4ED8]" />
            Settings
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex min-h-[38px] w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2]"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      )}
    </div>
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
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [sidebarOpen]);

  const handleLogout = async () => {
    setSidebarOpen(false);
    await logout();
    toast({ title: 'Signed out', description: 'Your session has been securely ended.' });
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex min-h-[42px] items-center gap-3 rounded-md px-3 py-2 text-[13.5px] font-medium transition-colors ${
      isActive
        ? 'bg-[#EFF6FF] text-[#1D4ED8] font-semibold'
        : 'text-[#111827] hover:bg-[#F3F4F6]'
    }`;

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-15 items-center justify-between border-b border-[#E5E7EB] px-4">
        <Link to="/dashboard" onClick={() => setSidebarOpen(false)}>
          <EkatraLogo size={26} />
        </Link>
        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-md text-neutral-600 hover:bg-neutral-100 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Primary navigation">
        {MAIN_NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setSidebarOpen(false)}
            className={navLinkClass}
          >
            <item.icon className="h-4.5 w-4.5 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-[#E5E7EB] p-3 safe-pb">
        {user?.role === 'admin' && (
          <Link
            to="/admin"
            onClick={() => setSidebarOpen(false)}
            className="mb-2 flex min-h-[38px] items-center gap-2 rounded-md border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1.5 text-xs font-medium text-[#1D4ED8] hover:bg-[#DBEAFE]"
          >
            <ShieldCheck className="h-4 w-4 shrink-0" />
            Admin Console
          </Link>
        )}

        <div className="mb-2 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-2">
          <p className="truncate text-xs font-semibold text-[#0A0A0A]">{user?.fullName}</p>
          <p className="truncate text-[11px] text-neutral-600">{user?.email}</p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[#D1D5DB] bg-white px-2.5 py-1.5 text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2]"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full overflow-x-clip bg-[#F9FAFB]">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-[#E5E7EB] bg-white lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile Slide-Over Drawer */}
      <div
        className={`fixed inset-0 z-50 flex lg:hidden transition-opacity duration-200 ${
          sidebarOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!sidebarOpen}
      >
        <div className="fixed inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
        <aside
          className={`relative z-10 h-full w-[min(82vw,290px)] bg-white shadow-xl transition-transform duration-200 ease-out ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <SidebarContent />
        </aside>
      </div>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Compact Mobile Top Bar (< lg) */}
        <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E5E7EB] bg-white px-3.5 sm:px-6 lg:hidden">
          <Link to="/dashboard" className="shrink-0">
            <EkatraLogo size={24} />
          </Link>
          <div className="flex items-center gap-2">
            <ProfileAvatarButton size="h-8 w-8" />
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-md border border-[#E5E7EB] text-[#111827] hover:bg-[#F3F4F6]"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Page Title Header (with top-right Profile logo menu on desktop) */}
        <header className="flex flex-col gap-3 border-b border-[#E5E7EB] bg-white px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:sticky lg:top-0 lg:z-20 lg:min-h-16 lg:px-8">
          <div className="min-w-0">
            <h1 className="break-words text-[17px] font-semibold tracking-tight text-[#0A0A0A] sm:text-lg">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-0.5 break-words text-xs text-neutral-500">{subtitle}</p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0">
            {actions}
            <div className="hidden lg:block">
              <ProfileAvatarButton />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-3.5 py-4 pb-24 sm:px-6 sm:py-6 lg:px-8 lg:pb-8">
          {children}
        </main>

        <footer className="hidden border-t border-[#E5E7EB] bg-white px-6 py-3 text-[11px] text-neutral-500 lg:block lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
            <span>EKATRA — Independent digital documentation assistant.</span>
            <span>Verify final fees and rules on official .gov.in portals.</span>
          </div>
        </footer>
      </div>

      {/* Fixed Mobile Bottom Navigation Bar (< lg) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed right-0 bottom-0 left-0 z-30 border-t border-[#E5E7EB] bg-white safe-pb lg:hidden"
      >
        <div className="grid h-15 grid-cols-4">
          {BOTTOM_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 px-1 text-[10.5px] font-medium transition-colors ${
                  isActive ? 'text-[#1D4ED8] font-semibold' : 'text-[#52525B] hover:text-[#0A0A0A]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon className={`h-5 w-5 ${isActive ? 'text-[#1D4ED8]' : 'text-[#52525B]'}`} />
                  <span className="truncate">{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
