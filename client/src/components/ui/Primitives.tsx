import React from 'react';

export function Card({
  className = '',
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded border border-[#E8EDF2] bg-white ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export function Badge({
  className = '',
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-medium leading-4 ${className}`}
    >
      {children}
    </span>
  );
}

export function ProgressBar({
  value,
  className = '',
  barClassName = '',
}: {
  value: number;
  className?: string;
  barClassName?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={`h-2 w-full overflow-hidden rounded-sm bg-[#E8EDF2] ${className}`}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`h-full rounded-sm bg-[#174A7E] transition-all duration-200 ${barClassName}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-[#E8EDF2] ${className}`} />;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded border border-[#E8EDF2] bg-white px-6 py-10 text-center">
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded border border-[#E8EDF2] bg-[#F5F7FA] text-[#64748B]">
        <Icon className="h-4.5 w-4.5" />
      </div>
      <h3 className="text-sm font-semibold text-[#12345A]">{title}</h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#64748B]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
