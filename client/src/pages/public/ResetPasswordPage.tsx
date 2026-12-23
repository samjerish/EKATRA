import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { InstitutionalHeader } from '../../components/layout/AppShell';
import { Button } from '../../components/ui/Button';
import { inputClassName, labelClassName } from '../../components/ui/Modal';
import { api, getApiErrorMessage } from '../../lib/api';
import { useToast } from '../../context/ToastContext';

const schema = z.object({
  token: z.string().min(16, 'Reset token is required'),
  newPassword: z
    .string()
    .min(8, 'Minimum 8 characters')
    .regex(/[A-Z]/, 'Include at least one uppercase letter')
    .regex(/[0-9]/, 'Include at least one number'),
});

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ token: string; newPassword: string }>({
    resolver: zodResolver(schema),
    defaultValues: { token: params.get('token') || '', newPassword: '' },
  });

  const onSubmit = async (values: { token: string; newPassword: string }) => {
    setError('');
    try {
      await api.post('/auth/reset-password', values);
      toast({ title: 'Password updated', description: 'Please sign in with your new password.' });
      navigate('/login');
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FA] text-[#273444]">
      <InstitutionalHeader />
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded border border-[#E8EDF2] bg-white p-6 sm:p-7">
          <h1 className="text-lg font-bold text-[#12345A]">Set New Password</h1>
          {error && <div className="mt-4 rounded border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B]">{error}</div>}
          <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
            <div>
              <label className={labelClassName} htmlFor="token">Reset token</label>
              <input id="token" className={inputClassName} {...register('token')} />
              {errors.token && <p className="mt-1 text-xs text-[#B91C1C]">{errors.token.message}</p>}
            </div>
            <div>
              <label className={labelClassName} htmlFor="newPassword">New password</label>
              <input id="newPassword" type="password" placeholder="Min 8 chars, 1 uppercase, 1 number" className={inputClassName} {...register('newPassword')} />
              {errors.newPassword && <p className="mt-1 text-xs text-[#B91C1C]">{errors.newPassword.message}</p>}
            </div>
          <Button type="submit" variant="blue" className="w-full" loading={isSubmitting}>Update Password</Button>
        </form>
        </div>
      </main>
    </div>
  );
}
