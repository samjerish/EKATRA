import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { InstitutionalHeader } from '../../components/layout/AppShell';
import { Button } from '../../components/ui/Button';
import { inputClassName, labelClassName } from '../../components/ui/Modal';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { INDIAN_STATES, LANGUAGES, normalizeEkatraEmail } from '../../lib/constants';
import { getApiErrorMessage, isStaticPreviewWithoutApi } from '../../lib/api';

const schema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  emailHandle: z
    .string()
    .trim()
    .min(2, 'Choose a username (minimum 2 characters)')
    .regex(/^[a-zA-Z0-9._-]+$/, 'Use letters, numbers, dots, underscores, or hyphens only'),
  password: z
    .string()
    .min(8, 'Minimum 8 characters')
    .regex(/[A-Z]/, 'Include at least one uppercase letter')
    .regex(/[0-9]/, 'Include at least one number'),
  age: z.coerce
    .number({ invalid_type_error: 'Enter your age' })
    .int('Age must be a whole number')
    .min(1, 'Enter a valid age (1–120)')
    .max(120, 'Enter a valid age (1–120)'),
  phone: z
    .string()
    .trim()
    .min(8, 'Phone number is required')
    .max(20)
    .regex(/^[+\d\s-]{8,18}$/, 'Enter a valid phone number'),
  state: z.string().min(2, 'Select your state'),
  preferredLanguage: z.string().min(2),
  privacyConsent: z.boolean().refine((v) => v === true, {
    message: 'Consent is required to create an account.',
  }),
});

type FormValues = z.infer<typeof schema>;

export function RegisterPage() {
  const { register: registerUser } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { state: 'Maharashtra', preferredLanguage: 'English', privacyConsent: false },
  });

  const handlePreview = normalizeEkatraEmail(watch('emailHandle') || '');

  const onSubmit = async (values: FormValues) => {
    setServerError('');
    try {
      const email = normalizeEkatraEmail(values.emailHandle);
      await registerUser({
        fullName: values.fullName,
        email,
        password: values.password,
        age: values.age,
        phone: values.phone,
        state: values.state,
        preferredLanguage: values.preferredLanguage,
        privacyConsent: values.privacyConsent,
      });
      toast({ title: 'Account created', description: `Your EKATRA ID is ${email}` });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Could not complete registration.'));
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FA] text-[#273444]">
      <InstitutionalHeader />
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-10">
        <div className="w-full max-w-lg rounded border border-[#E8EDF2] bg-white p-6 sm:p-7">
          <h1 className="text-lg font-bold text-[#12345A]">Create Your @ekatra.com Account</h1>
          <p className="mt-1 text-xs text-[#64748B]">
            Choose a dedicated website email ID ending with <strong>@ekatra.com</strong>. No Aadhaar or PAN required.
          </p>

          {isStaticPreviewWithoutApi() && (
            <div className="mt-4 rounded border border-[#F6E0A6] bg-[#FEF9EC] px-3 py-2.5 text-xs leading-relaxed text-[#B7791F]">
              GitHub Pages serves the static frontend only. To register and sync documents, open your local full-stack app at{' '}
              <a href="http://localhost:5173/register" className="font-semibold underline">
                http://localhost:5173/register
              </a>{' '}
              or configure <code className="font-mono">VITE_API_URL</code>.
            </div>
          )}

        {serverError && (
          <div className="mt-4 rounded border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#B91C1C]">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className={labelClassName} htmlFor="fullName">Full name</label>
              <input id="fullName" placeholder="e.g., Priya Nair" className={inputClassName} {...register('fullName')} />
              {errors.fullName && <p className="mt-1 text-xs text-[#DC2626]">{errors.fullName.message}</p>}
            </div>

            <div className="sm:col-span-2">
              <label className={labelClassName} htmlFor="emailHandle">Choose your EKATRA Email ID</label>
              <div className="flex rounded-md border border-[#D1D5DB] bg-white focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-[#2563EB]/15">
                <input
                  id="emailHandle"
                  placeholder="priya.nair"
                  className="w-full rounded-l-md border-0 bg-transparent px-3 py-2 text-[13px] text-[#0A0A0A] placeholder:text-neutral-400 focus:outline-none"
                  {...register('emailHandle')}
                />
                <span className="inline-flex shrink-0 items-center rounded-r-md border-l border-[#E5E7EB] bg-[#F3F4F6] px-3 text-xs font-medium text-[#111827]">
                  @ekatra.com
                </span>
              </div>
              {handlePreview && !errors.emailHandle && (
                <p className="mt-1 text-[11px] text-[#2563EB]">Your sign-in ID will be: <strong>{handlePreview}</strong></p>
              )}
              {errors.emailHandle && <p className="mt-1 text-xs text-[#DC2626]">{errors.emailHandle.message}</p>}
            </div>

            <div className="sm:col-span-2">
              <label className={labelClassName} htmlFor="password">Password</label>
              <input id="password" type="password" placeholder="Min 8 chars, 1 uppercase, 1 number" className={inputClassName} {...register('password')} />
              {errors.password && <p className="mt-1 text-xs text-[#DC2626]">{errors.password.message}</p>}
            </div>

            <div>
              <label className={labelClassName} htmlFor="state">State / Union Territory</label>
              <select id="state" className={inputClassName} {...register('state')}>
                {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div>
              <label className={labelClassName} htmlFor="preferredLanguage">Preferred Language</label>
              <select id="preferredLanguage" className={inputClassName} {...register('preferredLanguage')}>
                {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>

            <div>
              <label className={labelClassName} htmlFor="age">Age</label>
              <input
                id="age"
                type="number"
                min={1}
                max={120}
                inputMode="numeric"
                placeholder="e.g., 21"
                className={inputClassName}
                {...register('age')}
              />
              {errors.age && <p className="mt-1 text-xs text-[#DC2626]">{errors.age.message}</p>}
            </div>

            <div>
              <label className={labelClassName} htmlFor="phone">
                Phone number
              </label>
              <input id="phone" type="tel" required placeholder="+91 98XXXXXXXX" className={inputClassName} {...register('phone')} />
              {errors.phone && <p className="mt-1 text-xs text-[#DC2626]">{errors.phone.message}</p>}
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 rounded border border-[#E5E7EB] bg-[#F9FAFB] p-3 text-[11.5px] text-[#4B5563]">
            <input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-[#2563EB]" {...register('privacyConsent')} />
            <span>
              I understand EKATRA is an independent documentation assistant and consent to storing
              my account details (including age for relevant document recommendations) securely. All
              documents you upload and your personal content are localized only for you — no one
              can access them unless you share your credentials.
            </span>
          </label>
          {errors.privacyConsent && <p className="text-xs text-[#DC2626]">{errors.privacyConsent.message}</p>}

          <Button type="submit" variant="blue" className="w-full" size="lg" loading={isSubmitting}>
            Create @ekatra.com Account
          </Button>
        </form>

        <p className="mt-5 text-center text-xs text-[#64748B]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#174A7E] hover:underline">Sign in</Link>
        </p>
        </div>
      </main>
    </div>
  );
}
