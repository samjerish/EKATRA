import React from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  maxWidth = 'max-w-lg',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-3 pb-6 sm:items-center sm:p-4">
      <div
        className="fixed inset-0 bg-slate-900/35 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        style={{ colorScheme: 'light' }}
        className={`relative z-10 max-h-[90dvh] w-full overflow-y-auto ${maxWidth} rounded-md border border-[#CBD5E1] bg-white p-5 pb-7 text-[#273444] shadow-lg sm:p-6 sm:pb-8`}
      >
        <div className="mb-4 flex items-start justify-between gap-3 border-b border-[#E8EDF2] pb-3">
          <div className="min-w-0">
            <h2 className="break-words text-base font-semibold text-[#12345A]">{title}</h2>
            {description && <p className="mt-0.5 text-xs text-[#64748B]">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
            aria-label="Close modal"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  loading = false,
  danger = true,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  loading?: boolean;
  danger?: boolean;
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-md">
      <p className="text-sm leading-relaxed text-[#4B5563]">{message}</p>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="outline" className="w-full sm:w-auto" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button
          variant={danger ? 'danger' : 'primary'}
          className="w-full sm:w-auto"
          onClick={onConfirm}
          loading={loading}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}

export const inputClassName =
  'w-full min-w-0 rounded border border-[#CBD5E1] bg-white px-3 py-2 text-[14px] sm:text-[13px] text-[#273444] placeholder:text-[#94A3B8] transition-colors focus:border-[#174A7E] focus:outline-none focus:ring-2 focus:ring-[#174A7E]/15';

export const labelClassName = 'mb-1 block text-xs font-semibold text-[#12345A]';
