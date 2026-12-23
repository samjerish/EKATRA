import { useEffect, useRef, useState, FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useLocation } from 'react-router-dom';
import { Save, ShieldCheck, Trash2, Camera, Laptop, Download, LogOut } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { Card } from '../../components/ui/Primitives';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog, inputClassName, labelClassName } from '../../components/ui/Modal';
import { AvatarCropModal } from '../../components/profile/AvatarCropModal';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api, API_BASE_URL, getApiErrorMessage } from '../../lib/api';
import { INDIAN_STATES, LANGUAGES, LIFE_EVENT_OPTIONS, formatDate } from '../../lib/constants';

export function ProfileSettingsPage() {
  const { user, refreshUser, logout } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [tab, setTab] = useState<'profile' | 'privacy'>(
    new URLSearchParams(location.search).get('tab') === 'privacy' ? 'privacy' : 'profile',
  );
  const [cropFile, setCropFile] = useState<File | null>(null);

  // Always open Citizen Profile first when clicking Profile & Settings / Settings
  useEffect(() => {
    const requested = new URLSearchParams(location.search).get('tab');
    setTab(requested === 'privacy' ? 'privacy' : 'profile');
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (user?.age !== undefined) setAge(String(user.age));
    if (user?.profile?.ageRange) setAgeRange(user.profile.ageRange);
  }, [user?.age, user?.profile?.ageRange]);

  // Profile fields
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [age, setAge] = useState(user?.age ? String(user.age) : '');
  const [state, setState] = useState(user?.state || 'Maharashtra');
  const [preferredLanguage, setPreferredLanguage] = useState(user?.preferredLanguage || 'English');
  const [ageRange, setAgeRange] = useState(user?.profile?.ageRange || '18_25');
  const [educationLevel, setEducationLevel] = useState(user?.profile?.educationLevel || 'undergraduate');
  const [employmentStatus, setEmploymentStatus] = useState(user?.profile?.employmentStatus || 'student');
  const [lifeEvents, setLifeEvents] = useState<string[]>(user?.profile?.lifeEvents || []);

  // Preferences fields
  const [emailEnabled, setEmailEnabled] = useState(user?.emailNotificationsEnabled ?? true);
  const [leadDays, setLeadDays] = useState(user?.reminderDaysBeforeExpiry ?? 60);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const avatarSrc = user?.avatarUrl
    ? user.avatarUrl.startsWith('http')
      ? user.avatarUrl
      : `${API_BASE_URL.replace(/\/api$/, '')}${user.avatarUrl}`
    : '';

  const initials = (user?.fullName || 'U')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const toggleEvent = (id: string) => {
    setLifeEvents((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const uploadAvatarMutation = useMutation({
    mutationFn: async (file: File) => {
      const fd = new FormData();
      fd.append('avatar', file);
      await api.post('/users/me/avatar', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
    onSuccess: async () => {
      setCropFile(null);
      await refreshUser();
      toast({ title: 'Profile image updated' });
    },
    onError: (err) => {
      toast({ title: 'Upload failed', description: getApiErrorMessage(err), variant: 'error' });
    },
  });

  const removeAvatarMutation = useMutation({
    mutationFn: async () => {
      await api.delete('/users/me/avatar');
    },
    onSuccess: async () => {
      await refreshUser();
      toast({ title: 'Profile image removed' });
    },
  });

  const saveProfileMutation = useMutation({
    mutationFn: async () => {
      await api.put('/users/me', {
        fullName,
        phone,
        ...(age.trim() ? { age: Number(age) } : {}),
        state,
        preferredLanguage,
        profile: { ageRange, educationLevel, employmentStatus, lifeEvents },
      });
    },
    onSuccess: async () => {
      await refreshUser();
      qc.invalidateQueries({ queryKey: ['recommendations'] });
      qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
      toast({ title: 'Profile updated', description: 'Recommended documents have been refreshed.' });
    },
    onError: (err) => {
      toast({ title: 'Update failed', description: getApiErrorMessage(err), variant: 'error' });
    },
  });

  const savePrefsMutation = useMutation({
    mutationFn: async () => {
      await api.put('/users/me', {
        emailNotificationsEnabled: emailEnabled,
        reminderDaysBeforeExpiry: Number(leadDays),
      });
    },
    onSuccess: async () => {
      await refreshUser();
      toast({ title: 'Notification preferences saved' });
    },
    onError: (err) => {
      toast({ title: 'Save failed', description: getApiErrorMessage(err), variant: 'error' });
    },
  });

  const deleteAccountMutation = useMutation({
    mutationFn: async () => {
      await api.delete('/users/me');
    },
    onSuccess: async () => {
      await logout();
      toast({ title: 'Account deleted', description: 'All account data and My Drive files were erased.' });
      navigate('/');
    },
    onError: (err) => {
      toast({ title: 'Deletion failed', description: getApiErrorMessage(err), variant: 'error' });
    },
  });

  const sessionsQuery = useQuery({
    queryKey: ['user-sessions'],
    queryFn: async () => {
      const res = await api.get('/users/sessions');
      return res.data.data as Array<{
        sessionId: string;
        deviceInformation: string;
        ipAddress: string;
        lastActiveAt: string;
        createdAt: string;
        isCurrent: boolean;
      }>;
    },
    enabled: tab === 'privacy',
  });

  const revokeSessionMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      await api.delete(`/users/sessions/${sessionId}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['user-sessions'] });
      toast({ title: 'Device session revoked' });
    },
    onError: (err) => {
      toast({ title: 'Could not revoke session', description: getApiErrorMessage(err), variant: 'error' });
    },
  });

  const revokeOthersMutation = useMutation({
    mutationFn: async () => {
      await api.post('/users/sessions/revoke-others');
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['user-sessions'] });
      toast({ title: 'All other device sessions signed out' });
    },
  });

  const [mfaSetup, setMfaSetup] = useState<{ secret: string; otpauthUrl: string } | null>(null);
  const [mfaVerifyCode, setMfaVerifyCode] = useState('');
  const [mfaDisablePassword, setMfaDisablePassword] = useState('');
  const [mfaBusy, setMfaBusy] = useState(false);

  const handleStartMfaSetup = async () => {
    setMfaBusy(true);
    try {
      const res = await api.post('/users/me/mfa/setup');
      setMfaSetup(res.data.data);
      setMfaVerifyCode('');
    } catch (err) {
      toast({ title: 'Could not start MFA setup', description: getApiErrorMessage(err), variant: 'error' });
    } finally {
      setMfaBusy(false);
    }
  };

  const handleEnableMfa = async (e: FormEvent) => {
    e.preventDefault();
    setMfaBusy(true);
    try {
      await api.post('/users/me/mfa/enable', { code: mfaVerifyCode });
      await refreshUser();
      setMfaSetup(null);
      setMfaVerifyCode('');
      toast({ title: 'Two-factor authentication enabled' });
    } catch (err) {
      toast({ title: 'Invalid authenticator code', description: getApiErrorMessage(err), variant: 'error' });
    } finally {
      setMfaBusy(false);
    }
  };

  const handleDisableMfa = async (e: FormEvent) => {
    e.preventDefault();
    setMfaBusy(true);
    try {
      await api.post('/users/me/mfa/disable', { password: mfaDisablePassword });
      await refreshUser();
      setMfaDisablePassword('');
      toast({ title: 'Two-factor authentication disabled' });
    } catch (err) {
      toast({ title: 'Could not disable MFA', description: getApiErrorMessage(err), variant: 'error' });
    } finally {
      setMfaBusy(false);
    }
  };

  const handleExportData = async () => {
    try {
      const res = await api.get('/users/me/export', { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ekatra-personal-data-export.json';
      a.click();
      URL.revokeObjectURL(url);
      toast({ title: 'Personal data exported' });
    } catch (err) {
      toast({ title: 'Export failed', description: getApiErrorMessage(err), variant: 'error' });
    }
  };

  return (
    <AppShell
      title="Profile & Settings"
      subtitle="Manage your profile photo, details, preferences, and privacy."
    >
      <div className="max-w-3xl space-y-5">
        <div className="no-scrollbar flex overflow-x-auto border-b border-[#D8E0E8]">
          <button
            type="button"
            onClick={() => setTab('profile')}
            className={`shrink-0 border-b-2 px-4 py-2.5 text-xs font-semibold transition-colors ${
              tab === 'profile'
                ? 'border-[#1D4ED8] text-[#0B2545]'
                : 'border-transparent text-slate-500 hover:text-[#0B2545]'
            }`}
          >
            Citizen Profile
          </button>
          <button
            type="button"
            onClick={() => setTab('privacy')}
            className={`shrink-0 border-b-2 px-4 py-2.5 text-xs font-semibold transition-colors ${
              tab === 'privacy'
                ? 'border-[#1D4ED8] text-[#0B2545]'
                : 'border-transparent text-slate-500 hover:text-[#0B2545]'
            }`}
          >
            Preferences &amp; Privacy
          </button>
        </div>

        {tab === 'profile' ? (
          <form
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              saveProfileMutation.mutate();
            }}
            className="space-y-5"
          >
            {/* Profile Photo Upload Card */}
            <Card className="p-5">
              <h2 className="text-sm font-semibold text-[#0B2545]">Profile Image</h2>
              <div className="mt-4 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#CBD5E1] bg-[#0A0A0A] text-xl font-bold text-white">
                  {avatarSrc ? (
                    <img src={avatarSrc} alt={user?.fullName || 'Profile'} className="h-full w-full object-cover" />
                  ) : (
                    initials
                  )}
                </div>
                <div className="space-y-2">
                  <p className="text-xs text-[#4B5563]">
                    Upload a JPG or PNG image (max 5 MB). Shown in the top-right profile menu.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/jpeg,image/png"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          if (!['image/jpeg', 'image/png'].includes(f.type)) {
                            toast({
                              title: 'Unsupported image',
                              description: 'Please choose a JPG or PNG file.',
                              variant: 'error',
                            });
                          } else {
                            setCropFile(f);
                          }
                        }
                        e.target.value = '';
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      loading={uploadAvatarMutation.isPending}
                      onClick={() => fileRef.current?.click()}
                    >
                      <Camera className="h-3.5 w-3.5" />
                      {avatarSrc ? 'Change Photo' : 'Upload Photo'}
                    </Button>
                    {avatarSrc && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-[#DC2626] hover:bg-[#FEF2F2]"
                        loading={removeAvatarMutation.isPending}
                        onClick={() => removeAvatarMutation.mutate()}
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="text-sm font-semibold text-[#0B2545]">Basic Information</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClassName}>Full Name</label>
                  <input value={fullName} onChange={(e) => setFullName(e.target.value)} className={inputClassName} />
                </div>
                <div>
                  <label className={labelClassName}>EKATRA Email ID (read-only)</label>
                  <input value={user?.email || ''} disabled className={`${inputClassName} bg-[#F8FAFC] opacity-75`} />
                </div>
                <div>
                  <label className={labelClassName}>Phone (optional)</label>
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClassName} />
                </div>
                <div>
                  <label className={labelClassName}>Age</label>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    inputMode="numeric"
                    placeholder="e.g., 21"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className={inputClassName}
                  />
                </div>
                <div>
                  <label className={labelClassName}>State / UT</label>
                  <select value={state} onChange={(e) => setState(e.target.value)} className={inputClassName}>
                    {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelClassName}>Preferred Language</label>
                  <select value={preferredLanguage} onChange={(e) => setPreferredLanguage(e.target.value)} className={inputClassName}>
                    {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="text-sm font-semibold text-[#0B2545]">Document Recommendation Profile</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Helps suggest relevant documents for your stage of life (no sensitive ID numbers required).
              </p>

              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div>
                  <label className={labelClassName}>Age Range</label>
                  <select value={ageRange} onChange={(e) => setAgeRange(e.target.value as typeof ageRange)} className={inputClassName}>
                    <option value="under_18">Under 18</option>
                    <option value="18_25">18 – 25</option>
                    <option value="26_35">26 – 35</option>
                    <option value="36_50">36 – 50</option>
                    <option value="51_60">51 – 60</option>
                    <option value="above_60">Above 60</option>
                  </select>
                </div>
                <div>
                  <label className={labelClassName}>Education Level</label>
                  <select value={educationLevel} onChange={(e) => setEducationLevel(e.target.value as typeof educationLevel)} className={inputClassName}>
                    <option value="school">School</option>
                    <option value="high_school">High School (12th)</option>
                    <option value="undergraduate">Undergraduate</option>
                    <option value="postgraduate">Postgraduate</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className={labelClassName}>Employment Status</label>
                  <select value={employmentStatus} onChange={(e) => setEmploymentStatus(e.target.value as typeof employmentStatus)} className={inputClassName}>
                    <option value="student">Student</option>
                    <option value="salaried">Salaried</option>
                    <option value="self_employed">Self-employed</option>
                    <option value="business_owner">Business owner</option>
                    <option value="seeking">Seeking employment</option>
                    <option value="homemaker">Homemaker</option>
                    <option value="retired">Retired</option>
                  </select>
                </div>
              </div>

              <div className="mt-4">
                <label className={labelClassName}>Current / Upcoming Life Events</label>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {LIFE_EVENT_OPTIONS.map((ev) => {
                    const checked = lifeEvents.includes(ev.id);
                    return (
                      <label
                        key={ev.id}
                        className={`flex cursor-pointer items-center gap-2 rounded border px-3 py-2 text-xs font-medium ${
                          checked
                            ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#0B2545]'
                            : 'border-[#D8E0E8] bg-white text-[#334155] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <input type="checkbox" checked={checked} onChange={() => toggleEvent(ev.id)} className="h-3.5 w-3.5 rounded border-slate-300 text-[#1D4ED8]" />
                        {ev.label}
                      </label>
                    );
                  })}
                </div>
              </div>
            </Card>

            <div className="flex justify-end">
              <Button type="submit" variant="blue" className="w-full sm:w-auto" loading={saveProfileMutation.isPending}>
                <Save className="h-4 w-4" /> Save Profile
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-5">
            <Card className="p-5">
              <h2 className="text-sm font-semibold text-[#0B2545]">Reminder Preferences</h2>
              <div className="mt-4 space-y-4">
                <label className="flex items-center justify-between gap-4 text-xs text-[#334155]">
                  <div>
                    <p className="font-semibold text-[#0B2545]">Email notifications (future integration)</p>
                    <p className="text-slate-500">Opt in to receive expiry alerts once email delivery is connected.</p>
                  </div>
                  <input type="checkbox" checked={emailEnabled} onChange={(e) => setEmailEnabled(e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-[#1D4ED8]" />
                </label>

                <div className="max-w-xs">
                  <label className={labelClassName}>Default expiry reminder lead time (days)</label>
                  <input type="number" min={7} max={365} value={leadDays} onChange={(e) => setLeadDays(Number(e.target.value))} className={inputClassName} />
                </div>

                <Button variant="blue" size="sm" loading={savePrefsMutation.isPending} onClick={() => savePrefsMutation.mutate()}>
                  Save Preferences
                </Button>
              </div>
            </Card>

            <Card className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-[#0B2545]">Active Devices &amp; Sessions</h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Your account syncs across laptops, tablets, and phones. Revoke any device you no longer recognise.
                  </p>
                </div>
                {(sessionsQuery.data?.filter((s) => !s.isCurrent).length || 0) > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    loading={revokeOthersMutation.isPending}
                    onClick={() => revokeOthersMutation.mutate()}
                  >
                    <LogOut className="h-3.5 w-3.5" /> Sign Out Other Devices
                  </Button>
                )}
              </div>

              <div className="mt-4 divide-y divide-[#E5E7EB] rounded-md border border-[#E5E7EB]">
                {sessionsQuery.isLoading ? (
                  <p className="p-3 text-xs text-slate-500">Loading active sessions...</p>
                ) : (sessionsQuery.data || []).length === 0 ? (
                  <p className="p-3 text-xs text-slate-500">No active device sessions found.</p>
                ) : (
                  (sessionsQuery.data || []).map((s) => (
                    <div
                      key={s.sessionId}
                      className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <Laptop className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
                        <div>
                          <p className="font-semibold text-[#0A0A0A]">
                            {s.deviceInformation}{' '}
                            {s.isCurrent && (
                              <span className="ml-1.5 rounded bg-[#EFF6FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#1D4ED8]">
                                This device
                              </span>
                            )}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Last active: {formatDate(s.lastActiveAt)}
                            {s.ipAddress ? ` · ${s.ipAddress}` : ''}
                          </p>
                        </div>
                      </div>
                      {!s.isCurrent && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-[#DC2626] hover:bg-[#FEF2F2]"
                          loading={revokeSessionMutation.isPending}
                          onClick={() => revokeSessionMutation.mutate(s.sessionId)}
                        >
                          Revoke
                        </Button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </Card>

            <Card className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-[#0B2545]">
                    Optional Two-Factor Authentication (MFA)
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Add an extra 6-digit TOTP authenticator verification step when signing in from new devices.
                  </p>
                </div>
                <span
                  className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                    user?.mfaEnabled
                      ? 'bg-[#DCFCE7] text-[#166534]'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {user?.mfaEnabled ? 'Enabled' : 'Not enabled'}
                </span>
              </div>

              {!user?.mfaEnabled && !mfaSetup && (
                <div className="mt-4">
                  <Button variant="outline" size="sm" loading={mfaBusy} onClick={handleStartMfaSetup}>
                    Enable Authenticator App (TOTP)
                  </Button>
                </div>
              )}

              {!user?.mfaEnabled && mfaSetup && (
                <form onSubmit={handleEnableMfa} className="mt-4 space-y-3 rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-3.5 text-xs">
                  <p className="font-medium text-[#0B2545]">
                    1. Add this setup key to Google Authenticator, Authy, or 1Password:
                  </p>
                  <code className="block break-all rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 font-mono text-xs font-semibold text-[#12345A]">
                    {mfaSetup.secret}
                  </code>
                  <p className="text-[11px] text-slate-500">
                    Account: {user?.email} · Issuer: EKATRA · 30s SHA1
                  </p>
                  <div className="flex flex-wrap items-end gap-2">
                    <div className="flex-1 min-w-[160px]">
                      <label className={labelClassName} htmlFor="enableMfaCode">
                        2. Enter 6-digit code
                      </label>
                      <input
                        id="enableMfaCode"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="123456"
                        value={mfaVerifyCode}
                        onChange={(e) => setMfaVerifyCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        className={inputClassName}
                        required
                      />
                    </div>
                    <Button type="submit" variant="blue" size="sm" loading={mfaBusy}>
                      Verify &amp; Enable
                    </Button>
                    <Button type="button" variant="ghost" size="sm" onClick={() => setMfaSetup(null)}>
                      Cancel
                    </Button>
                  </div>
                </form>
              )}

              {user?.mfaEnabled && (
                <form onSubmit={handleDisableMfa} className="mt-4 flex flex-wrap items-end gap-2 border-t border-[#E2E8F0] pt-4">
                  <div className="flex-1 min-w-[200px]">
                    <label className={labelClassName} htmlFor="disableMfaPwd">
                      Confirm password to disable MFA
                    </label>
                    <input
                      id="disableMfaPwd"
                      type="password"
                      placeholder="Current password"
                      value={mfaDisablePassword}
                      onChange={(e) => setMfaDisablePassword(e.target.value)}
                      className={inputClassName}
                      required
                    />
                  </div>
                  <Button type="submit" variant="outline" size="sm" loading={mfaBusy}>
                    Disable MFA
                  </Button>
                </form>
              )}
            </Card>

            <Card className="p-5">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#1D4ED8]" />
                <div>
                  <h2 className="text-sm font-semibold text-[#0B2545]">
                    Localized Data Ownership &amp; DPDP Rights
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    All documents you upload and your personal content are localized only for you — no one else can access them unless you share your credentials. Privacy consent recorded on: <strong>{formatDate(user?.privacyConsentAt)}</strong>.
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2.5 border-t border-[#E2E8F0] pt-4">
                <Button variant="outline" size="sm" className="w-full sm:w-auto" onClick={handleExportData}>
                  <Download className="h-4 w-4" /> Export My Data (JSON)
                </Button>
                <Button variant="danger" size="sm" className="w-full sm:w-auto" onClick={() => setDeleteOpen(true)}>
                  <Trash2 className="h-4 w-4" /> Permanently Delete My Account
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>

      <AvatarCropModal
        file={cropFile}
        onClose={() => setCropFile(null)}
        onSave={(cropped) => uploadAvatarMutation.mutate(cropped)}
        saving={uploadAvatarMutation.isPending}
      />

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => deleteAccountMutation.mutate()}
        title="Permanently delete your account?"
        message="This cannot be undone. Your profile, checklist, reminders, folders, and all files in My Drive will be permanently erased."
        confirmLabel="Erase Everything"
        loading={deleteAccountMutation.isPending}
      />
    </AppShell>
  );
}
