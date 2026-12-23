import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, ArrowLeft } from 'lucide-react';
import { InstitutionalHeader } from '../../components/layout/AppShell';
import { Button } from '../../components/ui/Button';
import { inputClassName, labelClassName } from '../../components/ui/Modal';
import { api, getApiErrorMessage } from '../../lib/api';

const schema = z.object({ email: z.string().email('Enter a valid email address') });

export function ForgotPasswordPage() {
  const [submittedMsg, setSubmittedMsg] = useState('');
  const [devToken, setDevToken] = useState('');
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ email: string }>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: { email: string }) => {
    setError('');
    try {
      const res = await api.post('/auth/forgot-password', values);
      setSubmittedMsg(res.data.message);
      if (res.data.devResetToken) setDevToken(res.data.devResetToken);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FA] text-[#273444]">
      <InstitutionalHeader />
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded border border-[#E8EDF2] bg-white p-6 sm:p-7">
          <h1 className="text-lg font-bold text-[#12345A]">Reset Password</h1>
          <p className="mt-1 text-xs text-[#64748B]">Enter your registered @ekatra.com email ID to request a reset token.</p>

          {submittedMsg ? (
            <div className="mt-5 space-y-3">
              <div className="flex items-start gap-2 rounded border border-[#BFDBFE] bg-[#EFF6FF] p-3 text-xs text-[#1E40AF]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <p>{submittedMsg}</p>
              </div>
              {devToken && (
                <div className="rounded border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#92400E]">
                  <p className="font-semibold">Development Reset Token:</p>
                  <p className="mt-1 break-all font-mono text-[11px]">{devToken}</p>
                  <Link to={`/reset-password?token=${encodeURIComponent(devToken)}`} className="mt-2 inline-block font-semibold underline">
                    Continue to Reset Password →
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
              {error && <div className="rounded border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B]">{error}</div>}
              <div>
                <label className={labelClassName} htmlFor="email">Email address</label>
                <input id="email" type="email" placeholder="you@example.com" className={inputClassName} {...register('email')} />
                {errors.email && <p className="mt-1 text-xs text-[#B91C1C]">{errors.email.message}</p>}
              </div>
              <Button type="submit" className="w-full" loading={isSubmitting}>Send Reset Instructions</Button>
            </form>
          )}

        <Link to="/login" className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-[#174A7E] hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
        </Link>
        </div>
      </main>
    </div>
  );
}
