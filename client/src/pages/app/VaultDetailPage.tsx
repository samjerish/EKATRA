import { useState, FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  Trash2,
  Upload,
  Clock,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  History,
  FileText,
} from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { Card, Badge, Skeleton } from '../../components/ui/Primitives';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog, inputClassName, labelClassName } from '../../components/ui/Modal';
import { useToast } from '../../context/ToastContext';
import { api, API_BASE_URL, getApiErrorMessage } from '../../lib/api';
import { VaultDocument } from '../../types';
import { formatBytes, formatDate, getVaultStatusMeta } from '../../lib/constants';

export function VaultDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [newFile, setNewFile] = useState<File | null>(null);
  const [versionNote, setVersionNote] = useState('');

  const { data: doc, isLoading, isError } = useQuery<VaultDocument>({
    queryKey: ['vault-detail', id],
    queryFn: async () => (await api.get(`/vault/${id}`)).data.data,
    enabled: Boolean(id),
  });

  const canInlinePreview = Boolean(
    doc && (doc.mimeType.startsWith('image/') || doc.mimeType === 'application/pdf'),
  );

  const { data: previewInfo } = useQuery<{ url: string; expiresInSeconds: number }>({
    queryKey: ['vault-preview-url', id, doc?.versionNumber],
    queryFn: async () => (await api.get(`/vault/${id}/download`, { params: { mode: 'inline' } })).data.data,
    enabled: Boolean(doc && canInlinePreview),
    staleTime: 60_000,
  });

  const fullPreviewUrl = previewInfo?.url
    ? previewInfo.url.startsWith('http')
      ? previewInfo.url
      : `${API_BASE_URL.replace(/\/api$/, '')}${previewInfo.url}`
    : '';

  const versionMutation = useMutation({
    mutationFn: async () => {
      if (!newFile || !doc) throw new Error('Select a replacement file.');
      const formData = new FormData();
      formData.append('file', newFile);
      formData.append('existingVaultId', doc._id);
      if (versionNote) formData.append('versionNote', versionNote);
      await api.post('/vault/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vault-detail', id] });
      qc.invalidateQueries({ queryKey: ['vault'] });
      setNewFile(null);
      setVersionNote('');
      toast({ title: 'New version uploaded', description: 'Previous version retained in history.' });
    },
    onError: (err) => {
      toast({ title: 'Version upload failed', description: getApiErrorMessage(err), variant: 'error' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await api.delete(`/vault/${id}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vault'] });
      qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
      toast({ title: 'File permanently deleted' });
      navigate('/drive', { replace: true });
    },
  });

  const handleDownload = async () => {
    try {
      const res = await api.get(`/vault/${id}/download`);
      const url: string = res.data.data.url;
      const resolved = url.startsWith('http')
        ? url
        : `${API_BASE_URL.replace(/\/api$/, '')}${url}`;
      window.open(resolved, '_blank', 'noopener,noreferrer');
    } catch (err) {
      toast({ title: 'Download failed', description: getApiErrorMessage(err), variant: 'error' });
    }
  };

  return (
    <AppShell
      title={doc?.title || 'File Preview'}
      subtitle="My Drive · Private preview, signed download & version history"
      actions={
        doc && (
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleDownload}>
              <Download className="h-3.5 w-3.5" /> Download
            </Button>
            <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </Button>
          </div>
        )
      }
    >
      {isLoading ? (
        <Skeleton className="h-96 w-full" />
      ) : isError || !doc ? (
        <Card className="p-8 text-center">
          <p className="text-sm font-semibold text-[#0B2545]">File not found or access denied.</p>
          <Link to="/drive" className="mt-3 inline-block">
            <Button variant="outline" size="sm">Back to My Drive</Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-5">
          <Link to="/drive" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8] hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to My Drive
          </Link>

          <div className="grid gap-5 lg:grid-cols-12">
            <Card className="overflow-hidden lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
                  <span className="break-words">
                    {canInlinePreview
                      ? `Signed preview (${previewInfo?.expiresInSeconds || 180}s expiry)`
                      : 'Private file (download to open)'}
                  </span>
                </span>
                <span className="max-w-full truncate font-mono text-[11px] text-slate-500">{doc.originalFilename}</span>
              </div>

              <div className="flex min-h-[280px] items-center justify-center bg-[#F4F6F9] p-3 sm:min-h-[420px] sm:p-4">
                {canInlinePreview ? (
                  fullPreviewUrl ? (
                    doc.mimeType.startsWith('image/') ? (
                      <img src={fullPreviewUrl} alt={doc.title} className="max-h-[440px] w-full rounded border border-[#D8E0E8] bg-white object-contain sm:max-h-[540px] sm:w-auto" />
                    ) : (
                      <iframe title={doc.title} src={fullPreviewUrl} className="h-[380px] w-full rounded border border-[#D8E0E8] bg-white sm:h-[540px]" />
                    )
                  ) : (
                    <Skeleton className="h-64 w-full" />
                  )
                ) : (
                  <div className="text-center">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-md border border-[#CBD5E1] bg-white text-[#0B2545]">
                      <FileText className="h-6 w-6" />
                    </div>
                    <p className="text-sm font-semibold text-[#0B2545]">{doc.fileExtension} Document</p>
                    <p className="mt-1 text-xs text-slate-600">
                      Inline browser preview is available for PDF, JPG, and PNG files.
                    </p>
                    <Button variant="primary" size="sm" className="mt-4" onClick={handleDownload}>
                      <Download className="h-3.5 w-3.5" /> Download {doc.originalFilename}
                    </Button>
                  </div>
                )}
              </div>
            </Card>

            <div className="space-y-4 lg:col-span-4">
              <Card className="p-5">
                <Badge className={getVaultStatusMeta(doc.verificationStatus).className}>
                  {getVaultStatusMeta(doc.verificationStatus).label}
                </Badge>
                <dl className="mt-4 space-y-2.5 text-xs">
                  <div className="flex justify-between gap-2"><dt className="text-slate-500">Format</dt><dd className="font-mono font-medium text-[#0B2545]">{doc.fileExtension}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-slate-500">Category</dt><dd className="font-medium text-[#0B2545]">{doc.category}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-slate-500">Size</dt><dd className="font-medium tabular-nums text-[#0B2545]">{formatBytes(doc.fileSize)}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-slate-500">Version</dt><dd className="font-medium text-[#0B2545]">v{doc.versionNumber}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-slate-500">Uploaded</dt><dd className="font-medium text-[#0B2545]">{formatDate(doc.uploadedAt)}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-slate-500">Expiry Date</dt><dd className="font-medium text-[#0B2545]">{formatDate(doc.expiryDate)}</dd></div>
                </dl>
                {doc.description && (
                  <p className="mt-3.5 border-t border-[#E2E8F0] pt-3 text-xs text-slate-600">{doc.description}</p>
                )}
              </Card>

              {doc.verificationReport && (
                <Card className="p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#0A0A0A] uppercase">
                      <ShieldCheck className="h-4 w-4 text-[#059669]" /> Document Check Report
                    </h3>
                    <Badge className="border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]">
                      {doc.verificationReport.score}% Passed
                    </Badge>
                  </div>
                  <ul className="mt-3 space-y-2 text-xs">
                    {doc.verificationReport.checks.map((c) => (
                      <li key={c.id} className="flex items-start gap-2">
                        {c.passed ? (
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#059669]" />
                        ) : (
                          <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DC2626]" />
                        )}
                        <div>
                          <p className="font-medium text-[#0A0A0A]">{c.label}</p>
                          <p className="text-[11px] text-[#6B7280]">{c.detail}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 border-t border-[#E5E7EB] pt-2.5 text-[10.5px] text-[#6B7280]">
                    {doc.verificationReport.disclaimer}
                  </p>
                </Card>
              )}

              <Card className="p-5">
                <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  <Upload className="h-3.5 w-3.5" /> Upload New Version
                </h3>
                <form
                  onSubmit={(e: FormEvent) => {
                    e.preventDefault();
                    versionMutation.mutate();
                  }}
                  className="mt-3 space-y-3"
                >
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx,.txt,.csv"
                    onChange={(e) => setNewFile(e.target.files?.[0] || null)}
                    className="block w-full text-xs text-slate-600 file:mr-2 file:rounded file:border file:border-[#CBD5E1] file:bg-[#F8FAFC] file:px-2.5 file:py-1 file:text-xs file:font-medium"
                  />
                  <div>
                    <label className={labelClassName}>Note (optional)</label>
                    <input value={versionNote} onChange={(e) => setVersionNote(e.target.value)} placeholder="e.g., Updated 2026 copy" className={inputClassName} />
                  </div>
                  <Button type="submit" variant="outline" size="sm" className="w-full" disabled={!newFile} loading={versionMutation.isPending}>
                    Upload Replacement
                  </Button>
                </form>
              </Card>

              {doc.previousVersions.length > 0 && (
                <Card className="p-5">
                  <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    <History className="h-3.5 w-3.5" /> Version History
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs">
                    {doc.previousVersions.slice().reverse().map((v) => (
                      <li key={v.versionNumber} className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
                        <div className="flex justify-between font-medium text-[#0B2545]">
                          <span>v{v.versionNumber} · {v.originalFilename}</span>
                          <span>{formatBytes(v.fileSize)}</span>
                        </div>
                        <p className="mt-0.5 flex items-center gap-1 text-[10.5px] text-slate-500">
                          <Clock className="h-3 w-3" /> {formatDate(v.uploadedAt)}
                          {v.note && ` · ${v.note}`}
                        </p>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => deleteMutation.mutate()}
        title="Delete file permanently?"
        message="This permanently removes the file and all historical versions from My Drive."
        confirmLabel="Delete Forever"
        loading={deleteMutation.isPending}
      />
    </AppShell>
  );
}
