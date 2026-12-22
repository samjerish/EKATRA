import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'blue' | 'teal' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  children,
  ...rest
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-1 disabled:opacity-55 disabled:pointer-events-none cursor-pointer';

  const variants = {
    primary: 'bg-[#0A0A0A] text-white hover:bg-[#262626] border border-[#0A0A0A]',
    blue: 'bg-[#2563EB] text-white hover:bg-[#1D4ED8] border border-[#2563EB]',
    teal: 'bg-[#2563EB] text-white hover:bg-[#1D4ED8] border border-[#2563EB]',
    secondary: 'bg-[#F3F4F6] text-[#0A0A0A] hover:bg-[#E5E7EB] border border-[#E5E7EB]',
    outline: 'border border-[#D1D5DB] bg-white text-[#111827] hover:bg-[#F9FAFB] hover:border-[#9CA3AF]',
    ghost: 'text-[#111827] hover:bg-[#F3F4F6]',
    danger: 'bg-[#DC2626] text-white hover:bg-[#B91C1C] border border-[#DC2626]',
  };

  const sizes = {
    sm: 'min-h-[36px] sm:min-h-0 sm:h-8 px-3 text-xs',
    md: 'min-h-[40px] sm:min-h-0 sm:h-9 px-3.5 text-[13px]',
    lg: 'min-h-[44px] sm:min-h-0 sm:h-10.5 px-5 text-sm',
  };

  return (
    <button
      disabled={disabled || loading}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...rest}
    >
      {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
      {children}
    </button>
  );
}
