import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, History, Plus, Trash2 } from 'lucide-react';
import { adminApi } from './api';

interface RequiredDocItem {
  key: string;
  label: string;
  description?: string;
  mandatory: boolean;
  acceptedAlternatives: string[];
  acceptedFormats: string[];
  categoryHint?: string;
}

interface AdminGovDoc {
  _id: string;
  slug: string;
  name: string;
  issuingAuthority: string;
  officialApplicationUrl: string;
  requirementsSourceLabel: string;
  requirementsSourceUrl: string;
  verificationStatus: 'verified_source' | 'partially_verified' | 'requires_verification';
  lastVerifiedAt: string | null;
  requirementsUpdatedAt: string | null;
  items: RequiredDocItem[];
}

interface DiffPreview {
  documentName: string;
  previousItems: RequiredDocItem[];
  newItems: RequiredDocItem[];
  addedItems: string[];
  removedItems: string[];
  modifiedItems: Array<{ key: string; label: string; changes: string[] }>;
  hasChanges: boolean;
}

interface ChangeHistoryEntry {
  _id: string;
  adminUsername: string;
  changedAt: string;
  verifiedAt?: string;
  officialSourceLabel?: string;
  officialSourceUrl?: string;
  addedItems: string[];
  removedItems: string[];
  modifiedItems: Array<{ key: string; label: string; changes: string[] }>;
  previousItems: RequiredDocItem[];
  newItems: RequiredDocItem[];
}

function formatDateInput(iso: string | null) {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
}

function formatDisplayDate(iso?: string | null) {
  if (!iso) return 'Not recorded';
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? 'Not recorded'
    : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function RequiredDocumentsPanel() {
  const [docs, setDocs] = useState<AdminGovDoc[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [items, setItems] = useState<RequiredDocItem[]>([]);
  const [sourceLabel, setSourceLabel] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [verificationStatus, setVerificationStatus] =
    useState<'verified_source' | 'partially_verified' | 'requires_verification'>('verified_source');
  const [lastVerifiedAt, setLastVerifiedAt] = useState('');

  const [newLabel, setNewLabel] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newAlts, setNewAlts] = useState('');
  const [newMandatory, setNewMandatory] = useState(true);

  const [preview, setPreview] = useState<DiffPreview | null>(null);
  const [history, setHistory] = useState<ChangeHistoryEntry[]>([]);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadHistory = useCallback(async (docId: string) => {
    try {
      const res = await adminApi.get(`/required-documents/${docId}/history`);
      setHistory(res.data.data || []);
    } catch {
      setHistory([]);
    }
  }, []);

  const loadDocs = useCallback(async () => {
    try {
      const res = await adminApi.get('/required-documents');
      const list = (res.data.data || []) as AdminGovDoc[];
      setDocs(list);
      if (list.length > 0 && !selectedId) {
        const passport = list.find((d) => d.slug === 'passport') || list[0];
        setSelectedId(passport._id);
      }
    } catch {
      setErrorMsg('Unable to load government documents list.');
    }
  }, [selectedId]);

  useEffect(() => {
    loadDocs();
  }, [loadDocs]);

  const activeDoc = docs.find((d) => d._id === selectedId) || null;

  useEffect(() => {
    if (!activeDoc) return;
    setItems(activeDoc.items || []);
    setSourceLabel(activeDoc.requirementsSourceLabel || activeDoc.issuingAuthority);
    setSourceUrl(activeDoc.requirementsSourceUrl || activeDoc.officialApplicationUrl || '');
    setVerificationStatus(activeDoc.verificationStatus || 'verified_source');
    setLastVerifiedAt(formatDateInput(activeDoc.lastVerifiedAt));
    setPreview(null);
    setStatusMsg('');
    setErrorMsg('');
    loadHistory(activeDoc._id);
  }, [activeDoc, loadHistory]);

  const handleAddItem = () => {
    if (!newLabel.trim()) return;
    const key = `req_${Date.now().toString(36)}`;
    const alts = newAlts
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    setItems((prev) => [
      ...prev,
      {
        key,
        label: newLabel.trim(),
        description: newDesc.trim(),
        mandatory: newMandatory,
        acceptedAlternatives: alts,
        acceptedFormats: ['PDF', 'JPG', 'PNG'],
      },
    ]);
    setNewLabel('');
    setNewDesc('');
    setNewAlts('');
    setNewMandatory(true);
    setPreview(null);
  };

  const handlePreview = async () => {
    if (!activeDoc) return;
    setErrorMsg('');
    setStatusMsg('');
    try {
      const res = await adminApi.post(`/required-documents/${activeDoc._id}/preview`, {
        items,
        requirementsSourceLabel: sourceLabel,
        requirementsSourceUrl: sourceUrl,
        lastVerifiedAt: lastVerifiedAt || null,
        verificationStatus,
      });
      setPreview(res.data.data);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error
          ?.message || 'Could not generate preview.';
      setErrorMsg(msg);
    }
  };

  const handlePublish = async () => {
    if (!activeDoc) return;
    setSaving(true);
    setErrorMsg('');
    try {
      const res = await adminApi.put(`/required-documents/${activeDoc._id}`, {
        items,
        requirementsSourceLabel: sourceLabel,
        requirementsSourceUrl: sourceUrl,
        lastVerifiedAt: lastVerifiedAt || null,
        verificationStatus,
        confirmed: true,
      });
      const notified = res.data?.data?.notifiedUsersCount || 0;
      setPreview(null);
      setStatusMsg(
        `Published updated required documents for ${activeDoc.name}. Notified ${notified} user(s) tracking this document.`,
      );
      await loadDocs();
      await loadHistory(activeDoc._id);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error
          ?.message || 'Could not publish changes.';
      setErrorMsg(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Document Selector & Official Source Metadata */}
      <div className="rounded border border-[#E5E7EB] bg-white p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="flex-1 md:max-w-md">
            <label className="mb-1 block text-xs font-semibold text-[#12345A]">
              Select Government Application
            </label>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full rounded border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold text-[#12345A]"
            >
              {docs.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          {activeDoc && (
            <div className="flex flex-wrap gap-4 text-xs text-[#64748B]">
              {activeDoc.requirementsUpdatedAt && (
                <span>
                  Last updated:{' '}
                  <strong className="text-[#12345A]">
                    {formatDisplayDate(activeDoc.requirementsUpdatedAt)}
                  </strong>
                </span>
              )}
              <span>
                Last verified:{' '}
                <strong className="text-[#12345A]">
                  {formatDisplayDate(activeDoc.lastVerifiedAt)}
                </strong>
              </span>
            </div>
          )}
        </div>

        <div className="mt-4 grid gap-3 border-t border-[#E8EDF2] pt-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[#12345A]">
              Official Source Name
            </label>
            <input
              value={sourceLabel}
              onChange={(e) => setSourceLabel(e.target.value)}
              placeholder="e.g., Official Passport Seva portal"
              className="w-full rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[#12345A]">
              Official Source Link
            </label>
            <input
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[#12345A]">
              Information Status
            </label>
            <select
              value={verificationStatus}
              onChange={(e) =>
                setVerificationStatus(e.target.value as typeof verificationStatus)
              }
              className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
            >
              <option value="verified_source">Verified Official Source</option>
              <option value="partially_verified">Partially Verified</option>
              <option value="requires_verification">Requires Verification</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[#12345A]">
              Last Verified Date
            </label>
            <input
              type="date"
              value={lastVerifiedAt}
              onChange={(e) => setLastVerifiedAt(e.target.value)}
              className="w-full rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
            />
          </div>
        </div>
      </div>

      {statusMsg && (
        <div className="flex items-center gap-2 rounded border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 text-xs font-medium text-[#16794B]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="rounded border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#B91C1C]">
          {errorMsg}
        </div>
      )}

      {/* Editable Required Supporting Documents List */}
      <div className="rounded border border-[#E5E7EB] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] bg-[#F5F7FA] px-5 py-3">
          <h2 className="text-xs font-bold uppercase tracking-wide text-[#12345A]">
            Required Supporting Documents ({items.length})
          </h2>
          <button
            type="button"
            onClick={handlePreview}
            className="cursor-pointer rounded bg-[#12345A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#174A7E]"
          >
            Preview Changes &amp; Publish
          </button>
        </div>

        <div className="divide-y divide-[#E8EDF2]">
          {items.map((item, idx) => (
            <div key={item.key} className="grid gap-3 px-5 py-3.5 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-4">
                <label className="mb-1 block text-[10.5px] font-semibold text-[#64748B]">
                  Supporting Document Name
                </label>
                <input
                  value={item.label}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...next[idx], label: e.target.value };
                    setItems(next);
                    setPreview(null);
                  }}
                  className="w-full rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs font-medium text-[#12345A]"
                />
              </div>

              <div className="lg:col-span-3">
                <label className="mb-1 block text-[10.5px] font-semibold text-[#64748B]">
                  Description
                </label>
                <input
                  value={item.description || ''}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setItems(next);
                    setPreview(null);
                  }}
                  placeholder="Clarification or note..."
                  className="w-full rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
                />
              </div>

              <div className="lg:col-span-3">
                <label className="mb-1 block text-[10.5px] font-semibold text-[#64748B]">
                  Accepted Alternatives (comma-separated)
                </label>
                <input
                  value={(item.acceptedAlternatives || []).join(', ')}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = {
                      ...next[idx],
                      acceptedAlternatives: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    };
                    setItems(next);
                    setPreview(null);
                  }}
                  placeholder="e.g., Utility Bill, Bank Passbook"
                  className="w-full rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
                />
              </div>

              <div className="flex items-end justify-between gap-2 lg:col-span-2 lg:pt-5">
                <button
                  type="button"
                  onClick={() => {
                    const next = [...items];
                    next[idx] = { ...next[idx], mandatory: !next[idx].mandatory };
                    setItems(next);
                    setPreview(null);
                  }}
                  className={`cursor-pointer rounded border px-2.5 py-1 text-[11px] font-semibold ${
                    item.mandatory
                      ? 'border-[#174A7E] bg-[#174A7E] text-white'
                      : 'border-[#CBD5E1] bg-[#F5F7FA] text-[#64748B]'
                  }`}
                >
                  {item.mandatory ? 'Mandatory' : 'Optional'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setItems(items.filter((_, i) => i !== idx));
                    setPreview(null);
                  }}
                  className="cursor-pointer rounded border border-[#E5E7EB] p-1.5 text-[#DC2626] hover:bg-[#FEF2F2]"
                  aria-label={`Remove ${item.label}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Add New Required Supporting Document */}
        <div className="border-t border-[#E5E7EB] bg-[#F9FAFB] px-5 py-4">
          <p className="mb-2 text-xs font-semibold text-[#12345A]">
            Add Supporting Document
          </p>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
            <input
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="Document name (e.g., Birth Certificate)"
              className="rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs lg:col-span-4"
            />
            <input
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Description (optional)"
              className="rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs lg:col-span-3"
            />
            <input
              value={newAlts}
              onChange={(e) => setNewAlts(e.target.value)}
              placeholder="Accepted alternatives (comma-separated)"
              className="rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs lg:col-span-3"
            />
            <div className="flex items-center gap-2 lg:col-span-2">
              <label className="inline-flex items-center gap-1 text-xs font-medium text-[#273444]">
                <input
                  type="checkbox"
                  checked={newMandatory}
                  onChange={(e) => setNewMandatory(e.target.checked)}
                />
                Mandatory
              </label>
              <button
                type="button"
                onClick={handleAddItem}
                className="inline-flex cursor-pointer items-center gap-1 rounded bg-[#174A7E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#12345A]"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Before Publishing Comparison & Confirmation */}
      {preview && (
        <div className="rounded border-2 border-[#174A7E] bg-white p-5">
          <h3 className="text-sm font-bold text-[#12345A]">
            Confirm Changes Before Publishing — {preview.documentName}
          </h3>
          <p className="mt-1 text-xs text-[#64748B]">
            Application procedures, eligibility, and fees are unchanged. Existing user files in My
            Drive will be preserved.
          </p>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded border border-[#E8EDF2] bg-[#F5F7FA] p-3.5">
              <p className="text-[11px] font-bold uppercase text-[#64748B]">
                Previous List ({preview.previousItems.length})
              </p>
              <ul className="mt-2 space-y-1 text-xs text-[#273444]">
                {preview.previousItems.map((i) => (
                  <li key={i.key}>
                    • {i.label} ({i.mandatory ? 'Mandatory' : 'Optional'})
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded border border-[#CBD5E1] bg-white p-3.5">
              <p className="text-[11px] font-bold uppercase text-[#174A7E]">
                Updated List ({preview.newItems.length})
              </p>
              <ul className="mt-2 space-y-1 text-xs text-[#12345A]">
                {preview.newItems.map((i) => (
                  <li key={i.key}>
                    • {i.label} ({i.mandatory ? 'Mandatory' : 'Optional'})
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-3 space-y-1 text-xs">
            {preview.addedItems.length > 0 && (
              <p className="text-[#16794B]">
                <strong>Added:</strong> {preview.addedItems.join('; ')}
              </p>
            )}
            {preview.removedItems.length > 0 && (
              <p className="text-[#B91C1C]">
                <strong>Removed:</strong> {preview.removedItems.join('; ')}
              </p>
            )}
            {preview.modifiedItems.length > 0 && (
              <p className="text-[#B7791F]">
                <strong>Modified:</strong>{' '}
                {preview.modifiedItems.map((m) => `${m.label} (${m.changes.join(', ')})`).join('; ')}
              </p>
            )}
          </div>

          <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-[#E8EDF2] pt-4">
            <button
              type="button"
              onClick={() => setPreview(null)}
              className="cursor-pointer rounded border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#273444]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handlePublish}
              className="cursor-pointer rounded bg-[#16794B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#12623D] disabled:opacity-60"
            >
              {saving ? 'Publishing...' : 'Confirm & Publish Requirements'}
            </button>
          </div>
        </div>
      )}

      {/* Change History */}
      <div className="rounded border border-[#E5E7EB] bg-white">
        <div className="flex items-center gap-2 border-b border-[#E5E7EB] bg-[#F5F7FA] px-5 py-3">
          <History className="h-4 w-4 text-[#174A7E]" />
          <h3 className="text-xs font-bold uppercase tracking-wide text-[#12345A]">
            Required Documents Change History
          </h3>
        </div>
        {history.length === 0 ? (
          <p className="px-5 py-6 text-xs text-[#64748B]">
            No requirement changes recorded for this document yet.
          </p>
        ) : (
          <div className="divide-y divide-[#E8EDF2]">
            {history.map((h) => (
              <div key={h._id} className="space-y-1.5 px-5 py-3.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[#12345A]">
                    Updated by {h.adminUsername} · {formatDisplayDate(h.changedAt)}
                  </span>
                  <span className="text-[#64748B]">
                    Verified: {formatDisplayDate(h.verifiedAt)} · Source:{' '}
                    {h.officialSourceUrl ? (
                      <a
                        href={h.officialSourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#174A7E] hover:underline"
                      >
                        {h.officialSourceLabel || 'Official Portal'}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      h.officialSourceLabel || 'Not specified'
                    )}
                  </span>
                </div>
                {h.addedItems.length > 0 && (
                  <p className="text-[#16794B]">+ Added: {h.addedItems.join('; ')}</p>
                )}
                {h.removedItems.length > 0 && (
                  <p className="text-[#B91C1C]">− Removed: {h.removedItems.join('; ')}</p>
                )}
                {h.modifiedItems.length > 0 && (
                  <p className="text-[#B7791F]">
                    ~ Modified:{' '}
                    {h.modifiedItems.map((m) => `${m.label} (${m.changes.join(', ')})`).join('; ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
