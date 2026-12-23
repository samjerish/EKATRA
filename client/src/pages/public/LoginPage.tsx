import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { InstitutionalHeader } from '../../components/layout/AppShell';
import { Button } from '../../components/ui/Button';
import { inputClassName, labelClassName } from '../../components/ui/Modal';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getApiErrorMessage } from '../../lib/api';
import { normalizeEkatraEmail } from '../../lib/constants';

const schema = z.object({
  emailHandle: z.string().trim().min(1, 'Enter your EKATRA email ID'),
  password: z.string().min(1, 'Password is required'),
});

type FormValues = z.infer<typeof schema>;

export function LoginPage() {
  const { login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState('');
  const [requiresMfa, setRequiresMfa] = useState(false);
  const [mfaCode, setMfaCode] = useState('');

  const from = (location.state as { from?: string } | null)?.from || '/dashboard';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    setServerError('');
    try {
      const fullEmail = normalizeEkatraEmail(values.emailHandle);
      const result = await login(fullEmail, values.password, requiresMfa ? mfaCode : undefined);
      if (result.requiresMfa) {
        setRequiresMfa(true);
        return;
      }
      if (result.user) {
        toast({
          title: `Welcome back, ${result.user.fullName.split(' ')[0]}`,
          description: `Signed in as ${result.user.email}`,
        });
        navigate(from, { replace: true });
      }
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Invalid EKATRA email ID or password.'));
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FA] text-[#273444]">
      <InstitutionalHeader />
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded border border-[#E8EDF2] bg-white p-6 sm:p-7">
          <h1 className="text-lg font-bold text-[#12345A]">Citizen Sign In</h1>
          <p className="mt-1 text-xs text-[#64748B]">
            Sign in using your dedicated <strong>@ekatra.com</strong> email ID.
          </p>

        {serverError && (
          <div className="mt-4 rounded border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#B91C1C]">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
          <div>
            <label className={labelClassName} htmlFor="emailHandle">
              EKATRA Email ID
            </label>
            <div className="flex rounded-md border border-[#D1D5DB] bg-white focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-[#2563EB]/15">
              <input
                id="emailHandle"
                type="text"
                autoComplete="username"
                placeholder="yourname"
                className="w-full rounded-l-md border-0 bg-transparent px-3 py-2 text-[13px] text-[#0A0A0A] placeholder:text-neutral-400 focus:outline-none"
                {...register('emailHandle')}
              />
              <span className="inline-flex shrink-0 items-center rounded-r-md border-l border-[#E5E7EB] bg-[#F3F4F6] px-3 text-xs font-medium text-[#111827]">
                @ekatra.com
              </span>
            </div>
            {errors.emailHandle && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.emailHandle.message}</p>
            )}
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-medium text-[#111827]" htmlFor="password">
                Password
              </label>
              <Link to="/forgot-password" className="text-xs font-medium text-[#2563EB] hover:underline">
                Forgot password?
              </Link>
            </div>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter password"
              className={inputClassName}
              {...register('password')}
            />
            {errors.password && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.password.message}</p>
            )}
          </div>

          {requiresMfa && (
            <div>
              <label className={labelClassName} htmlFor="mfaCode">
                6-Digit Authenticator Code
              </label>
              <input
                id="mfaCode"
                type="text"
                inputMode="numeric"
                maxLength={6}
                autoComplete="one-time-code"
                placeholder="123456"
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className={inputClassName}
                autoFocus
              />
              <p className="mt-1 text-[11px] text-[#64748B]">
                Enter the 6-digit code from your authenticator app to complete sign in.
              </p>
            </div>
          )}

          <Button type="submit" variant="blue" className="w-full" size="lg" loading={isSubmitting}>
            {requiresMfa ? 'Verify & Sign In' : 'Sign In'}
          </Button>
          <p className="text-center text-[11px] text-[#64748B]">
            One-time sign-in keeps this device authenticated until you sign out.
          </p>
        </form>

        <p className="mt-5 text-center text-xs text-[#64748B]">
          New to EKATRA?{' '}
          <Link to="/register" className="font-semibold text-[#174A7E] hover:underline">
            Create your @ekatra.com ID
          </Link>
        </p>
        </div>
      </main>
    </div>
  );
}
