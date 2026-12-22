import { useEffect, useRef, useState, FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useLocation } from 'react-router-dom';
import { Save, ShieldCheck, Trash2, Camera } from 'lucide-react';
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
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#1D4ED8]" />
                <div>
                  <h2 className="text-sm font-semibold text-[#0B2545]">DPDP Privacy Consent &amp; Account Erasure</h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Privacy consent recorded on: <strong>{formatDate(user?.privacyConsentAt)}</strong>. You have the right to permanently delete your account, checklist, reminders, profile image, and every file stored in My Drive.
                  </p>
                </div>
              </div>
              <div className="mt-4 border-t border-[#E2E8F0] pt-4">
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
