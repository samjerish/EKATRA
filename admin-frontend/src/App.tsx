import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  Bell,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { adminApi, setAdminToken } from './api';
import { RequiredDocumentsPanel } from './RequiredDocumentsPanel';

interface AdminIdentity {
  id: string;
  username: string;
  role: string;
  mfaEnabled: boolean;
}

interface MemberRow {
  userId: string;
  name: string;
  age: number | null;
  accountStatus: 'active' | 'inactive';
  joinedDate: string;
}

interface AuditRow {
  _id: string;
  username: string;
  action: string;
  result: 'success' | 'denied' | 'error';
  detail?: string;
  timestamp: string;
}

function formatDate(d?: string) {
  if (!d) return '—';
  const dt = new Date(d);
  return Number.isNaN(dt.getTime())
    ? '—'
    : dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatDateTime(d?: string) {
  if (!d) return '—';
  const dt = new Date(d);
  return Number.isNaN(dt.getTime()) ? '—' : dt.toLocaleString('en-IN');
}

interface MemberEventItem {
  seq: number;
  eventType: 'logged_in' | 'registered';
  userId: string;
  name: string;
  timestamp: string;
}

function playLoginChime(audioCtx: AudioContext | null) {
  if (!audioCtx) return;
  try {
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    const now = audioCtx.currentTime;
    const playTone = (freq: number, startOffset: number, duration: number) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.18, now + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration);
    };
    playTone(659.25, 0, 0.22); // E5
    playTone(880.0, 0.14, 0.32); // A5
  } catch {
    // Ignore audio errors in headless/restricted browsers
  }
}

function speakLoginNotice(name: string) {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(`${name} logged in`);
      utter.rate = 1.0;
      utter.pitch = 1.0;
      window.speechSynthesis.speak(utter);
    }
  } catch {
    // Ignore speech synthesis errors
  }
}

export default function App() {
  const [admin, setAdmin] = useState<AdminIdentity | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [mfaToken, setMfaToken] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<'members' | 'requirements' | 'audit'>('members');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [stats, setStats] = useState({ totalMembers: 0, activeMembers: 0 });
  const [auditLogs, setAuditLogs] = useState<AuditRow[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [liveAlerts, setLiveAlerts] = useState<MemberEventItem[]>([]);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const [mfaSetupSecret, setMfaSetupSecret] = useState('');
  const lastSeqRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const fetchMembers = useCallback(async () => {
    setLoadingData(true);
    setDataError('');
    try {
      const params: Record<string, string> = {};
      if (search.trim()) params.search = search.trim();
      if (statusFilter !== 'all') params.status = statusFilter;
      const res = await adminApi.get('/members', { params });
      setMembers(res.data.data.members || []);
      setStats(res.data.data.stats || { totalMembers: 0, activeMembers: 0 });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error
          ?.message || 'Unable to fetch member directory.';
      setDataError(msg);
    } finally {
      setLoadingData(false);
    }
  }, [search, statusFilter]);

  const fetchAuditLogs = useCallback(async () => {
    try {
      const res = await adminApi.get('/audit-logs');
      setAuditLogs(res.data.data || []);
    } catch {
      // Ignore if unauthorized
    }
  }, []);

  useEffect(() => {
    if (admin) {
      fetchMembers();
    }
  }, [admin, fetchMembers]);

  useEffect(() => {
    if (admin && tab === 'audit') {
      fetchAuditLogs();
    }
  }, [admin, tab, fetchAuditLogs]);

  // Real-time polling for citizen login/registration events
  useEffect(() => {
    if (!admin) {
      lastSeqRef.current = null;
      return;
    }

    let cancelled = false;
    const pollEvents = async () => {
      try {
        const params =
          lastSeqRef.current !== null ? { since: String(lastSeqRef.current) } : undefined;
        const res = await adminApi.get('/member-events', { params });
        if (cancelled) return;
        const { latestSeq, events } = (res.data?.data || {
          latestSeq: 0,
          events: [],
        }) as { latestSeq: number; events: MemberEventItem[] };

        if (lastSeqRef.current === null) {
          lastSeqRef.current = latestSeq;
          return;
        }

        if (events.length > 0) {
          lastSeqRef.current = latestSeq;
          setLiveAlerts((prev) => [...events.slice().reverse(), ...prev].slice(0, 5));
          fetchMembers();
          if (soundEnabled) {
            playLoginChime(audioCtxRef.current);
            const latest = events[events.length - 1];
            speakLoginNotice(latest.name);
          }
        }
      } catch {
        // Ignore transient polling errors
      }
    };

    pollEvents();
    const timer = setInterval(pollEvents, 2500);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [admin, soundEnabled, fetchMembers]);

  const unlockAudio = () => {
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx && !audioCtxRef.current) {
        audioCtxRef.current = new Ctx();
      }
      if (audioCtxRef.current?.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
    } catch {
      // Ignore
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    unlockAudio();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await adminApi.post('/admin-auth/login', { username, password });
      const data = res.data.data;
      if (data.mfaRequired) {
        setMfaToken(data.mfaToken);
      } else {
        setAdminToken(data.accessToken);
        setAdmin(data.admin);
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error
          ?.message || 'Administrator sign in failed.';
      setAuthError(msg);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerifyMfa = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await adminApi.post('/admin-auth/verify-mfa', {
        mfaToken,
        code: mfaCode,
      });
      setAdminToken(res.data.data.accessToken);
      setAdmin(res.data.data.admin);
      setMfaToken('');
      setMfaCode('');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error
          ?.message || 'Invalid MFA verification code.';
      setAuthError(msg);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleEnableMfa = async () => {
    try {
      const res = await adminApi.post('/admin-auth/mfa/enable');
      setMfaSetupSecret(res.data.data.secret);
      setAdmin((prev) => (prev ? { ...prev, mfaEnabled: true } : prev));
    } catch {
      // Ignore
    }
  };

  const handleRemoveMember = async (member: MemberRow) => {
    const ok = window.confirm(
      `Permanently remove "${member.name}" (${member.userId}) and all their stored data?`,
    );
    if (!ok) return;
    setRemovingId(member.userId);
    setDataError('');
    try {
      await adminApi.delete(`/members/${member.userId}`);
      await fetchMembers();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error
          ?.message || 'Unable to remove member.';
      setDataError(msg);
    } finally {
      setRemovingId(null);
    }
  };

  const handleLogout = () => {
    setAdminToken(null);
    setAdmin(null);
    setMembers([]);
    setAuditLogs([]);
    setUsername('');
    setPassword('');
    setMfaSetupSecret('');
  };

  if (!admin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F7FA] px-4 py-10">
        <div className="w-full max-w-md rounded border border-[#E8EDF2] bg-white p-6 sm:p-7">
          <div className="flex items-center gap-2.5 border-b border-[#E8EDF2] pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded bg-[#12345A] text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-[#12345A]">
                EKATRA Admin Portal
              </h1>
              <p className="text-[11px] text-[#64748B]">
                Separate Restricted Member Directory Service
              </p>
            </div>
          </div>

          <div className="mt-4 rounded border border-[#CBD5E1] bg-[#F5F7FA] px-3 py-2.5 text-[11.5px] leading-relaxed text-[#273444]">
            Administrators can view only basic member directory metadata (User ID, Name, Age,
            Status, Joined Date). Citizen documents and Drive files are strictly inaccessible.
          </div>

          {authError && (
            <div className="mt-4 rounded border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#B91C1C]">
              {authError}
            </div>
          )}

          {!mfaToken ? (
            <form onSubmit={handleLogin} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#111827]">
                  Administrator Username
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter admin username"
                  className="w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-sm text-[#0A0A0A] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#111827]">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-sm text-[#0A0A0A] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded bg-[#12345A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#174A7E] disabled:opacity-60"
              >
                <Lock className="h-4 w-4" />
                {authLoading ? 'Signing in...' : 'Sign In to Admin Portal'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyMfa} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#111827]">
                  6-Digit Authenticator Code
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  placeholder="123456"
                  className="w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-center font-mono text-base tracking-widest text-[#0A0A0A] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full cursor-pointer rounded-md bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF]"
              >
                Verify MFA &amp; Continue
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#273444]">
      <header className="border-b border-[#E8EDF2] bg-white">
        <div className="h-1 w-full bg-[#12345A]" />
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded bg-[#12345A] text-white">
              <ShieldCheck className="h-4.5 w-4.5" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-[#12345A]">EKATRA Administrator Portal</h1>
              <p className="text-[11px] text-[#64748B]">
                Signed in as <strong>{admin.username}</strong> ({admin.role})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                unlockAudio();
                setSoundEnabled((v) => !v);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-medium text-[#12345A] hover:bg-[#F5F7FA]"
              title="Toggle login notification sound"
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-[#16794B]" /> Sound On
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-[#64748B]" /> Muted
                </>
              )}
            </button>
            {!admin.mfaEnabled && (
              <button
                type="button"
                onClick={handleEnableMfa}
                className="cursor-pointer rounded-md border border-[#D1D5DB] bg-white px-3 py-1.5 text-xs font-medium text-[#111827] hover:bg-[#F3F4F6]"
              >
                Enable MFA
              </button>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#D1D5DB] bg-white px-3 py-1.5 text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
        {liveAlerts.length > 0 && (
          <div className="space-y-2" aria-live="polite">
            {liveAlerts.map((ev) => (
              <div
                key={ev.seq}
                className="flex items-center justify-between gap-3 rounded border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-2.5 text-xs text-[#16794B]"
              >
                <div className="flex items-center gap-2.5">
                  <Bell className="h-4 w-4 shrink-0" />
                  <span>
                    <strong className="font-semibold text-[#12345A]">{ev.name}</strong> logged in
                    {ev.eventType === 'registered' ? ' (new account registered)' : ''} ·{' '}
                    <span className="text-[#64748B]">{formatDateTime(ev.timestamp)}</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setLiveAlerts((prev) => prev.filter((a) => a.seq !== ev.seq))}
                  className="text-[#64748B] hover:text-[#12345A]"
                  aria-label="Dismiss notification"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="rounded border border-[#CBD5E1] bg-white px-4 py-3 text-xs leading-relaxed text-[#273444]">
          <strong className="text-[#12345A]">Restricted Access Boundary:</strong> This separate administrator application can
          view only the allowlisted Member Directory (User ID, Name, Age, Account Status, Joined
          Date). Citizen My Drive files, Aadhaar/PAN, passwords, checklists, and personal records
          are isolated and cannot be accessed here.
        </div>

        {mfaSetupSecret && (
          <div className="rounded-md border border-[#A7F3D0] bg-[#ECFDF5] p-4 text-xs text-[#065F46]">
            <p className="font-semibold">MFA Enabled for {admin.username}</p>
            <p className="mt-1">
              Add this TOTP secret to your authenticator app:{' '}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono font-semibold">
                {mfaSetupSecret}
              </code>
            </p>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-md border border-[#E5E7EB] bg-white p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-[#6B7280]">Total Registered Members</p>
              <Users className="h-4 w-4 text-[#1D4ED8]" />
            </div>
            <p className="mt-2 text-2xl font-bold text-[#0A0A0A]">{stats.totalMembers}</p>
          </div>

          <div className="rounded-md border border-[#E5E7EB] bg-white p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-[#6B7280]">Currently Active Members</p>
              <Activity className="h-4 w-4 text-[#16A34A]" />
            </div>
            <p className="mt-2 text-2xl font-bold text-[#0A0A0A]">{stats.activeMembers}</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-[#E5E7EB]">
          <button
            type="button"
            onClick={() => setTab('members')}
            className={`cursor-pointer border-b-2 px-4 py-2.5 text-xs font-semibold ${
              tab === 'members'
                ? 'border-[#1D4ED8] text-[#0A0A0A]'
                : 'border-transparent text-[#6B7280] hover:text-[#0A0A0A]'
            }`}
          >
            Member Directory (Read-Only)
          </button>
          <button
            type="button"
            onClick={() => setTab('requirements')}
            className={`cursor-pointer border-b-2 px-4 py-2.5 text-xs font-semibold ${
              tab === 'requirements'
                ? 'border-[#12345A] text-[#12345A]'
                : 'border-transparent text-[#6B7280] hover:text-[#0A0A0A]'
            }`}
          >
            Required Documents Management
          </button>
          <button
            type="button"
            onClick={() => setTab('audit')}
            className={`cursor-pointer border-b-2 px-4 py-2.5 text-xs font-semibold ${
              tab === 'audit'
                ? 'border-[#1D4ED8] text-[#0A0A0A]'
                : 'border-transparent text-[#6B7280] hover:text-[#0A0A0A]'
            }`}
          >
            Admin Audit Logs
          </button>
        </div>

        {tab === 'requirements' ? (
          <RequiredDocumentsPanel />
        ) : tab === 'members' ? (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 sm:max-w-sm">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by Name or User ID..."
                  className="w-full rounded-md border border-[#D1D5DB] bg-white py-2 pr-3 pl-9 text-xs text-[#0A0A0A] focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
                  className="rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#0A0A0A]"
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Active Only</option>
                  <option value="inactive">Inactive Only</option>
                </select>

                <button
                  type="button"
                  onClick={fetchMembers}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-xs font-medium text-[#111827] hover:bg-[#F3F4F6]"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </div>
            </div>

            {dataError && (
              <div className="rounded border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#B91C1C]">
                {dataError}
              </div>
            )}

            <div className="overflow-x-auto rounded-md border border-[#E5E7EB] bg-white">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-[11px] font-semibold uppercase tracking-wide text-[#4B5563]">
                  <tr>
                    <th className="px-4 py-3">User ID</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Age</th>
                    <th className="px-4 py-3">Account Status</th>
                    <th className="px-4 py-3">Joined Date</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {members.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-xs text-[#6B7280]">
                        {loadingData ? 'Loading members...' : 'No matching members found.'}
                      </td>
                    </tr>
                  ) : (
                    members.map((m) => (
                      <tr key={m.userId} className="hover:bg-[#F9FAFB]">
                        <td className="px-4 py-3 font-mono text-[11px] text-[#374151]">
                          {m.userId}
                        </td>
                        <td className="px-4 py-3 font-medium text-[#0A0A0A]">{m.name}</td>
                        <td className="px-4 py-3 text-[#374151]">
                          {typeof m.age === 'number' ? m.age : 'Not provided'}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded px-2 py-0.5 text-[11px] font-medium ${
                              m.accountStatus === 'active'
                                ? 'bg-[#ECFDF5] text-[#15803D]'
                                : 'bg-[#F3F4F6] text-[#4B5563]'
                            }`}
                          >
                            {m.accountStatus === 'active' ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-[#374151]">{formatDate(m.joinedDate)}</td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            disabled={removingId === m.userId}
                            onClick={() => handleRemoveMember(m)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#FECACA] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] disabled:opacity-50"
                          >
                            <Trash2 className="h-3 w-3" />
                            {removingId === m.userId ? 'Removing...' : 'Remove'}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-md border border-[#E5E7EB] bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-[11px] font-semibold uppercase tracking-wide text-[#4B5563]">
                <tr>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Admin</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Result</th>
                  <th className="px-4 py-3">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {auditLogs.map((log) => (
                  <tr key={log._id} className="hover:bg-[#F9FAFB]">
                    <td className="px-4 py-3 whitespace-nowrap text-[#4B5563]">
                      {formatDateTime(log.timestamp)}
                    </td>
                    <td className="px-4 py-3 font-medium text-[#0A0A0A]">{log.username}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[#374151]">{log.action}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded px-2 py-0.5 text-[11px] font-medium ${
                          log.result === 'success'
                            ? 'bg-[#ECFDF5] text-[#15803D]'
                            : 'bg-[#FEF2F2] text-[#B91C1C]'
                        }`}
                      >
                        {log.result}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#6B7280]">{log.detail || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
