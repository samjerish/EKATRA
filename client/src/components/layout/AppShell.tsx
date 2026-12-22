import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  BookOpen,
  CheckSquare,
  HardDrive,
  Bell,
  UserCog,
  LogOut,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react';
import { EkatraLogo } from '../brand/EkatraLogo';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const MAIN_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/documents', label: 'Government Documents', icon: FileText },
  { to: '/guides', label: 'Application Guides', icon: BookOpen },
  { to: '/checklist', label: 'My Checklist', icon: CheckSquare },
  { to: '/drive', label: 'My Drive', icon: HardDrive },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/profile', label: 'Profile & Settings', icon: UserCog },
];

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

  const handleLogout = async () => {
    await logout();
    toast({ title: 'Signed out', description: 'Your session has been securely ended.' });
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2.5 rounded-md px-3 py-2 text-[13px] font-medium transition-colors ${
      isActive
        ? 'bg-[#EFF6FF] text-[#2563EB] font-semibold'
        : 'text-[#111827] hover:bg-[#F3F4F6]'
    }`;

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 items-center justify-between border-b border-[#E5E7EB] px-5">
        <Link to="/dashboard" onClick={() => setSidebarOpen(false)}>
          <EkatraLogo size={26} />
        </Link>
        <button
          type="button"
          className="rounded p-1 text-neutral-500 hover:bg-neutral-100 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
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
            <item.icon className="h-4 w-4 shrink-0" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-[#E5E7EB] p-3">
        {user?.role === 'admin' && (
          <Link
            to="/admin"
            onClick={() => setSidebarOpen(false)}
            className="mb-2 flex items-center gap-2 rounded-md border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1.5 text-xs font-medium text-[#1D4ED8] hover:bg-[#DBEAFE]"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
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
          className="flex w-full items-center justify-center gap-1.5 rounded-md border border-[#D1D5DB] bg-white px-2.5 py-1.5 text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2]"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F9FAFB]">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-[#E5E7EB] bg-white lg:block">
        <SidebarContent />
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/35" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 h-full w-64 bg-white shadow-xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] bg-white px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-md border border-[#E5E7EB] p-1.5 text-[#111827] hover:bg-[#F3F4F6] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-[17px] font-semibold tracking-tight text-[#0A0A0A]">
                {title}
              </h1>
              {subtitle && <p className="truncate text-xs text-neutral-500">{subtitle}</p>}
            </div>
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>

        <footer className="border-t border-[#E5E7EB] bg-white px-4 py-3 text-[11px] text-neutral-500 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
            <span>EKATRA — Independent digital documentation assistant.</span>
            <span>Verify final fees and rules on official .gov.in portals.</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
