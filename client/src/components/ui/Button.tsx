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
    'inline-flex items-center justify-center gap-2 rounded font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174A7E] focus-visible:ring-offset-1 disabled:opacity-55 disabled:pointer-events-none cursor-pointer';

  const variants = {
    primary: 'bg-[#12345A] text-white hover:bg-[#0E2947] border border-[#12345A]',
    blue: 'bg-[#174A7E] text-white hover:bg-[#12345A] border border-[#174A7E]',
    teal: 'bg-[#174A7E] text-white hover:bg-[#12345A] border border-[#174A7E]',
    secondary: 'bg-[#F5F7FA] text-[#12345A] hover:bg-[#E8EDF2] border border-[#D5DEE7]',
    outline: 'border border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F5F7FA] hover:border-[#94A3B8]',
    ghost: 'text-[#273444] hover:bg-[#F5F7FA]',
    danger: 'bg-[#B91C1C] text-white hover:bg-[#991B1B] border border-[#B91C1C]',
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
