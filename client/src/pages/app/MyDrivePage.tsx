import { useState, useRef, FormEvent, DragEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import {
  HardDrive,
  Upload,
  FolderPlus,
  Folder,
  ChevronRight,
  Search,
  FileText,
  FileSpreadsheet,
  Image as ImageIcon,
  File,
  Eye,
  Download,
  Pencil,
  Trash2,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  X,
} from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { Card, Badge, ProgressBar, Skeleton, EmptyState } from '../../components/ui/Primitives';
import { Button } from '../../components/ui/Button';
import { Modal, ConfirmDialog, inputClassName, labelClassName } from '../../components/ui/Modal';
import { useToast } from '../../context/ToastContext';
import { api, API_BASE_URL, getApiErrorMessage } from '../../lib/api';
import { DriveFolder, StorageStats, VaultDocument } from '../../types';
import {
  DRIVE_CATEGORIES,
  SUPPORTED_FILE_FORMATS,
  formatBytes,
  formatDate,
  getVaultStatusMeta,
} from '../../lib/constants';

const ACCEPT_ATTR =
  '.pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx,.txt,.csv,application/pdf,image/jpeg,image/png,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/plain,text/csv';

function FileTypeIcon({ ext }: { ext: string }) {
  const upper = ext.toUpperCase();
  if (['JPG', 'JPEG', 'PNG'].includes(upper)) {
    return <ImageIcon className="h-4 w-4 shrink-0 text-[#1D4ED8]" />;
  }
  if (['XLS', 'XLSX', 'CSV'].includes(upper)) {
    return <FileSpreadsheet className="h-4 w-4 shrink-0 text-[#047857]" />;
  }
  if (['PDF', 'DOC', 'DOCX', 'TXT'].includes(upper)) {
    return <FileText className="h-4 w-4 shrink-0 text-[#0B2545]" />;
  }
  return <File className="h-4 w-4 shrink-0 text-slate-500" />;
}

export function MyDrivePage() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [formatFilter, setFormatFilter] = useState('all');
  const [isDragging, setIsDragging] = useState(false);

  // Upload state
  const [uploadOpen, setUploadOpen] = useState(() => searchParams.get('upload') === '1');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadCategory, setUploadCategory] = useState(DRIVE_CATEGORIES[0]);
  const [uploadDescription, setUploadDescription] = useState('');
  const [uploadExpiry, setUploadExpiry] = useState('');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [verificationError, setVerificationError] = useState<{
    message: string;
    checks?: Array<{ id: string; label: string; passed: boolean; detail: string }>;
  } | null>(null);

  // Folder modals
  const [folderOpen, setFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderCategory, setNewFolderCategory] = useState(DRIVE_CATEGORIES[0]);
  const [deleteFolderTarget, setDeleteFolderTarget] = useState<DriveFolder | null>(null);

  // Edit / Rename file modal
  const [editTarget, setEditTarget] = useState<VaultDocument | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState(DRIVE_CATEGORIES[0]);
  const [editDescription, setEditDescription] = useState('');
  const [editExpiry, setEditExpiry] = useState('');
  const [editFolderId, setEditFolderId] = useState<string>('');
  const [deleteTarget, setDeleteTarget] = useState<VaultDocument | null>(null);

  const isSearching = Boolean(search.trim() || categoryFilter !== 'all' || formatFilter !== 'all');

  const { data: allFolders = [] } = useQuery<DriveFolder[]>({
    queryKey: ['drive-folders'],
    queryFn: async () => (await api.get('/drive/folders', { params: { parentId: 'all' } })).data.data,
  });

  const { data: driveResponse, isLoading } = useQuery<{
    data: VaultDocument[];
    storage: StorageStats;
  }>({
    queryKey: ['vault', search, categoryFilter, formatFilter, currentFolderId, isSearching],
    queryFn: async () => {
      const params: Record<string, string> = {};
      if (search.trim()) params.search = search.trim();
      if (categoryFilter !== 'all') params.category = categoryFilter;
      if (formatFilter !== 'all') params.fileType = formatFilter;
      if (!isSearching) {
        params.folderId = currentFolderId || 'root';
      } else {
        params.folderId = 'all';
      }
      const res = await api.get('/vault', { params });
      return { data: res.data.data, storage: res.data.storage };
    },
  });

  const visibleFolders = isSearching
    ? []
    : allFolders.filter((f) => (f.parentId || null) === currentFolderId);

  // Build breadcrumb trail
  const breadcrumbs: DriveFolder[] = [];
  let cursor = currentFolderId ? allFolders.find((f) => f._id === currentFolderId) : undefined;
  let guard = 0;
  while (cursor && guard < 20) {
    breadcrumbs.unshift(cursor);
    cursor = cursor.parentId ? allFolders.find((f) => f._id === cursor!.parentId) : undefined;
    guard++;
  }

  const closeUploadModal = () => {
    setUploadOpen(false);
    setSelectedFiles([]);
    setUploadProgress(null);
    setVerificationError(null);
    setUploadDescription('');
    setUploadExpiry('');
    if (searchParams.get('upload')) {
      searchParams.delete('upload');
      setSearchParams(searchParams, { replace: true });
    }
  };

  const uploadMutation = useMutation({
    mutationFn: async (filesToUpload: File[]) => {
      if (filesToUpload.length === 0) throw new Error('Select at least one file.');
      setUploadProgress(0);

      if (filesToUpload.length === 1) {
        const fd = new FormData();
        fd.append('file', filesToUpload[0]);
        fd.append('title', filesToUpload[0].name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim());
        fd.append('category', uploadCategory);
        if (currentFolderId) fd.append('folderId', currentFolderId);
        if (uploadDescription.trim()) fd.append('description', uploadDescription.trim());
        fd.append('expiryDate', uploadExpiry);

        const res = await api.post('/vault/upload', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (e) => {
            if (e.total) setUploadProgress(Math.round((e.loaded / e.total) * 100));
          },
        });
        return {
          uploaded: 1,
          rejected: 0,
          rejectedList: [] as Array<{ filename: string; reason: string }>,
          expiryAlert: res.data.expiryAlert as { withinTwoMonths?: boolean; expired?: boolean; daysRemaining?: number } | undefined,
        };
      }

      const fd = new FormData();
      for (const f of filesToUpload) fd.append('files', f);
      fd.append('category', uploadCategory);
      if (currentFolderId) fd.append('folderId', currentFolderId);
      if (uploadDescription.trim()) fd.append('description', uploadDescription.trim());
      fd.append('expiryDate', uploadExpiry);

      const res = await api.post('/vault/upload-multiple', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          if (e.total) setUploadProgress(Math.round((e.loaded / e.total) * 100));
        },
      });
      return {
        uploaded: res.data.data.length,
        rejected: res.data.rejected?.length || 0,
        rejectedList: (res.data.rejected || []) as Array<{ filename: string; reason: string }>,
        expiryAlert: res.data.expiryAlert as { withinTwoMonths?: boolean; expired?: boolean; daysRemaining?: number } | undefined,
      };
    },
    onSuccess: (summary) => {
      qc.invalidateQueries({ queryKey: ['vault'] });
      qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
      qc.invalidateQueries({ queryKey: ['notifications'] });
      if (summary.uploaded === 0 && summary.rejected > 0) {
        setUploadProgress(null);
        setVerificationError({
          message: `All ${summary.rejected} file(s) were rejected by document verification.`,
          checks: (summary.rejectedList || []).map((r, i) => ({
            id: `rej_${i}`,
            label: r.filename,
            passed: false,
            detail: r.reason,
          })),
        });
        return;
      }
      closeUploadModal();
      toast({
        title: `${summary.uploaded} file${summary.uploaded === 1 ? '' : 's'} verified & approved`,
        description:
          summary.rejected > 0
            ? `${summary.rejected} file(s) failed screening and were rejected.`
            : 'Passed format, signature, integrity & safety checks.',
        variant: summary.rejected > 0 ? 'info' : 'success',
      });
      if (summary.expiryAlert?.withinTwoMonths) {
        toast({
          title: summary.expiryAlert.expired ? 'Document Expired — Reminder Added' : 'Expiring Within 2 Months — Reminder Added',
          description: summary.expiryAlert.expired
            ? 'Added to Notifications immediately. Please renew and upload a fresh copy.'
            : `Expires in ${Math.max(summary.expiryAlert.daysRemaining || 0, 0)} day(s). Added to Notifications automatically.`,
          variant: 'info',
        });
      }
    },
    onError: (err: unknown) => {
      setUploadProgress(null);
      const axErr = err as { response?: { data?: { error?: { message?: string; details?: { checks?: Array<{ id: string; label: string; passed: boolean; detail: string }> } } } } };
      const details = axErr?.response?.data?.error?.details;
      const msg = getApiErrorMessage(err);
      if (details?.checks) {
        setVerificationError({ message: msg, checks: details.checks });
      } else {
        setVerificationError({ message: msg });
      }
      toast({ title: 'Document not approved', description: msg, variant: 'error' });
    },
  });

  const createFolderMutation = useMutation({
    mutationFn: async () => {
      await api.post('/drive/folders', {
        name: newFolderName.trim(),
        parentId: currentFolderId,
        category: newFolderCategory,
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['drive-folders'] });
      qc.invalidateQueries({ queryKey: ['vault'] });
      setFolderOpen(false);
      setNewFolderName('');
      toast({ title: 'Folder created' });
    },
    onError: (err) => {
      toast({ title: 'Could not create folder', description: getApiErrorMessage(err), variant: 'error' });
    },
  });

  const deleteFolderMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/drive/folders/${id}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['drive-folders'] });
      qc.invalidateQueries({ queryKey: ['vault'] });
      setDeleteFolderTarget(null);
      toast({ title: 'Folder deleted', description: 'Files inside were kept and moved up.' });
    },
  });

  const editFileMutation = useMutation({
    mutationFn: async () => {
      if (!editTarget) return null;
      const res = await api.patch(`/vault/${editTarget._id}`, {
        title: editTitle.trim(),
        category: editCategory,
        description: editDescription.trim(),
        expiryDate: editExpiry,
        folderId: editFolderId || null,
      });
      return res.data.expiryAlert as { withinTwoMonths?: boolean; expired?: boolean; daysRemaining?: number } | undefined;
    },
    onSuccess: (expiryAlert) => {
      qc.invalidateQueries({ queryKey: ['vault'] });
      qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
      qc.invalidateQueries({ queryKey: ['notifications'] });
      setEditTarget(null);
      toast({ title: 'File details updated' });
      if (expiryAlert?.withinTwoMonths) {
        toast({
          title: expiryAlert.expired ? 'Document Expired — Reminder Added' : 'Expiring Within 2 Months — Reminder Added',
          description: 'Added to your Notifications automatically.',
          variant: 'info',
        });
      }
    },
    onError: (err) => {
      toast({ title: 'Update failed', description: getApiErrorMessage(err), variant: 'error' });
    },
  });

  const deleteFileMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/vault/${id}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vault'] });
      qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
      setDeleteTarget(null);
      toast({ title: 'File permanently deleted' });
    },
  });

  const handleDownload = async (doc: VaultDocument) => {
    try {
      const res = await api.get(`/vault/${doc._id}/download`);
      const url: string = res.data.data.url;
      const fullUrl = url.startsWith('http')
        ? url
        : `${API_BASE_URL.replace(/\/api$/, '')}${url}`;
      window.open(fullUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      toast({ title: 'Download failed', description: getApiErrorMessage(err), variant: 'error' });
    }
  };

  const openEditModal = (doc: VaultDocument) => {
    setEditTarget(doc);
    setEditTitle(doc.title);
    setEditCategory(doc.category);
    setEditDescription(doc.description || '');
    setEditExpiry(doc.expiryDate ? new Date(doc.expiryDate).toISOString().slice(0, 10) : '');
    setEditFolderId(doc.folderId || '');
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = Array.from(e.dataTransfer.files);
    if (dropped.length > 0) {
      setSelectedFiles(dropped.slice(0, 10));
      setUploadOpen(true);
    }
  };

  const docs = driveResponse?.data || [];
  const storage = driveResponse?.storage;

  return (
    <AppShell
      title="My Drive"
      subtitle="Personal document storage with folders, multi-file upload, preview, and signed access."
      actions={
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setFolderOpen(true)}>
            <FolderPlus className="h-4 w-4" />
            New Folder
          </Button>
          <Button variant="primary" size="sm" onClick={() => setUploadOpen(true)}>
            <Upload className="h-4 w-4" />
            Upload Files
          </Button>
        </div>
      }
    >
      <div
        className="space-y-4"
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        {/* Storage Meter + Privacy Notice */}
        <div className="grid gap-4 lg:grid-cols-12">
          <Card className="p-4 lg:col-span-5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B2545]">
                <HardDrive className="h-4 w-4 text-[#1D4ED8]" /> Storage Usage
              </span>
              <span className="tabular-nums text-slate-600">
                {formatBytes(storage?.usedBytes || 0)} / {formatBytes(storage?.quotaBytes || 100 * 1024 * 1024)}
              </span>
            </div>
            <ProgressBar value={storage?.usedPercentage || 0} className="mt-2.5 h-2" />
            <p className="mt-1.5 text-[11px] text-slate-500">
              {storage?.fileCount || 0} files · {storage?.folderCount || 0} folders
            </p>
          </Card>

          <Card className="flex items-start gap-2.5 border-[#BFDBFE] bg-[#EFF6FF] p-4 text-xs text-[#1E3A8A] lg:col-span-7">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" />
            <p className="leading-relaxed">
              <strong>Private Cloud Storage:</strong> Supported formats include PDF, JPG, JPEG, PNG, DOC, DOCX, XLS, XLSX, TXT, and CSV (max 10 MB per file). Files are never public or stored in localStorage. Manually uploaded copies are labelled <strong>Uploaded (self-provided)</strong> — never government-verified.
            </p>
          </Card>
        </div>

        {/* Drag & Drop Quick Hint Banner */}
        {isDragging && (
          <div className="rounded-md border-2 border-dashed border-[#1D4ED8] bg-[#EFF6FF] px-6 py-8 text-center text-sm font-semibold text-[#0B2545]">
            Drop files here to upload to {breadcrumbs.length > 0 ? breadcrumbs[breadcrumbs.length - 1].name : 'My Drive'}
          </div>
        )}

        {/* Toolbar: Breadcrumbs + Search & Filters */}
        <Card className="p-4">
          <div className="flex flex-wrap items-center gap-1.5 border-b border-[#E2E8F0] pb-3 text-xs">
            <button
              type="button"
              onClick={() => setCurrentFolderId(null)}
              className={`font-semibold hover:underline ${
                currentFolderId === null ? 'text-[#0B2545]' : 'text-[#1D4ED8]'
              }`}
            >
              My Drive
            </button>
            {breadcrumbs.map((folder) => (
              <span key={folder._id} className="inline-flex items-center gap-1.5">
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                <button
                  type="button"
                  onClick={() => setCurrentFolderId(folder._id)}
                  className="font-semibold text-[#1D4ED8] hover:underline"
                >
                  {folder.name}
                </button>
              </span>
            ))}
          </div>

          <div className="mt-3 flex flex-col gap-2.5 md:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search files by name, description, or category..."
                className="w-full rounded-md border border-[#CBD5E1] bg-white py-1.5 pr-3 pl-9 text-xs focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#334155]"
            >
              <option value="all">All categories</option>
              {DRIVE_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={formatFilter}
              onChange={(e) => setFormatFilter(e.target.value)}
              className="rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#334155]"
            >
              <option value="all">All formats</option>
              {SUPPORTED_FILE_FORMATS.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>
        </Card>

        {/* Subfolders Grid */}
        {visibleFolders.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {visibleFolders.map((folder) => (
              <div
                key={folder._id}
                className="flex items-center justify-between rounded-md border border-[#D8E0E8] bg-white px-3.5 py-2.5 hover:border-[#94A3B8]"
              >
                <button
                  type="button"
                  onClick={() => setCurrentFolderId(folder._id)}
                  className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                >
                  <Folder className="h-4.5 w-4.5 shrink-0 text-[#1D4ED8]" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#0B2545]">{folder.name}</p>
                    <p className="truncate text-[10.5px] text-slate-500">{folder.category}</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteFolderTarget(folder)}
                  className="rounded p-1 text-slate-400 hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                  title="Delete folder"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Files Table */}
        {isLoading ? (
          <Skeleton className="h-60 w-full" />
        ) : docs.length === 0 && visibleFolders.length === 0 ? (
          <EmptyState
            icon={HardDrive}
            title="This folder is empty"
            description="Drag and drop files anywhere on this page or click Upload Files to add PDF, JPG, PNG, Word, or Excel documents."
            action={
              <Button variant="primary" size="sm" onClick={() => setUploadOpen(true)}>
                <Upload className="h-3.5 w-3.5" /> Upload Files
              </Button>
            }
          />
        ) : docs.length > 0 ? (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#D8E0E8] bg-[#F8FAFC] text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-2.5">File Name</th>
                    <th className="px-3 py-2.5">Format</th>
                    <th className="px-3 py-2.5">Category</th>
                    <th className="px-3 py-2.5">Size</th>
                    <th className="px-3 py-2.5">Upload Date</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-4 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {docs.map((doc) => {
                    const status = getVaultStatusMeta(doc.verificationStatus);
                    return (
                      <tr key={doc._id} className="hover:bg-[#F8FAFC]">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <FileTypeIcon ext={doc.fileExtension || 'FILE'} />
                            <div className="min-w-0">
                              <Link
                                to={`/vault/${doc._id}`}
                                className="block truncate font-semibold text-[#0B2545] hover:text-[#1D4ED8] hover:underline"
                              >
                                {doc.title}
                              </Link>
                              <p className="truncate text-[10.5px] text-slate-500">
                                {doc.originalFilename}
                                {doc.expiryDate && ` · Exp: ${formatDate(doc.expiryDate)}`}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3 font-mono text-[11px] text-[#334155]">
                          {doc.fileExtension || 'FILE'}
                        </td>
                        <td className="px-3 py-3 text-slate-600">{doc.category}</td>
                        <td className="px-3 py-3 tabular-nums text-slate-600">
                          {formatBytes(doc.fileSize)}
                        </td>
                        <td className="px-3 py-3 text-slate-600">{formatDate(doc.uploadedAt)}</td>
                        <td className="px-3 py-3">
                          <Badge className={status.className}>{status.label}</Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            <Link
                              to={`/vault/${doc._id}`}
                              className="rounded p-1.5 text-slate-500 hover:bg-[#EEF2F6] hover:text-[#0B2545]"
                              title="Preview & version history"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleDownload(doc)}
                              className="rounded p-1.5 text-slate-500 hover:bg-[#EEF2F6] hover:text-[#1D4ED8]"
                              title="Download"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(doc)}
                              className="rounded p-1.5 text-slate-500 hover:bg-[#EEF2F6] hover:text-[#0B2545]"
                              title="Rename / Edit details"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(doc)}
                              className="rounded p-1.5 text-slate-500 hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                              title="Delete"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        ) : null}
      </div>

      {/* Upload Modal (supports single & multiple files + drag/drop + progress) */}
      <Modal
        open={uploadOpen}
        onClose={closeUploadModal}
        title="Upload to My Drive"
        description="PDF, JPG, JPEG, PNG, DOC, DOCX, XLS, XLSX, TXT, or CSV (up to 10 MB each, max 10 files)."
      >
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            uploadMutation.mutate(selectedFiles);
          }}
          className="space-y-4"
        >
          <div
            onClick={() => fileInputRef.current?.click()}
            className="cursor-pointer rounded-md border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-6 text-center hover:border-[#1D4ED8]"
          >
            <Upload className="mx-auto h-6 w-6 text-[#1D4ED8]" />
            <p className="mt-2 text-xs font-semibold text-[#0B2545]">
              Click to select files or drag &amp; drop
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Current folder: {breadcrumbs.length > 0 ? breadcrumbs[breadcrumbs.length - 1].name : 'My Drive (root)'}
            </p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={ACCEPT_ATTR}
              onChange={(e) => {
                const picked = Array.from(e.target.files || []).slice(0, 10);
                setSelectedFiles(picked);
              }}
              className="hidden"
            />
          </div>

          {selectedFiles.length > 0 && (
            <ul className="max-h-32 space-y-1 overflow-y-auto rounded border border-[#E2E8F0] bg-[#F8FAFC] p-2 text-xs">
              {selectedFiles.map((f, idx) => (
                <li key={`${f.name}-${idx}`} className="flex items-center justify-between gap-2 px-2 py-1">
                  <span className="truncate font-medium text-[#0B2545]">{f.name}</span>
                  <div className="flex shrink-0 items-center gap-2 text-[11px] text-slate-500">
                    <span>{formatBytes(f.size)}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedFiles((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-slate-400 hover:text-[#B91C1C]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={labelClassName}>Category</label>
              <select
                value={uploadCategory}
                onChange={(e) => setUploadCategory(e.target.value)}
                className={inputClassName}
              >
                {DRIVE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClassName}>
                Expiry Date <span className="text-[#DC2626]">*</span>
              </label>
              <input
                type="date"
                required
                value={uploadExpiry}
                onChange={(e) => setUploadExpiry(e.target.value)}
                className={inputClassName}
              />
              <p className="mt-1 text-[10.5px] text-[#6B7280]">
                Auto-adds reminder &amp; alert if within 2 months of expiry.
              </p>
            </div>
          </div>

          <div>
            <label className={labelClassName}>Description (optional)</label>
            <textarea
              rows={2}
              value={uploadDescription}
              onChange={(e) => setUploadDescription(e.target.value)}
              placeholder="e.g., Front & back scan, keep safe for passport renewal"
              className={inputClassName}
            />
          </div>

          {uploadProgress !== null && (
            <div className="rounded-md border border-[#BFDBFE] bg-[#EFF6FF] p-3">
              <div className="mb-1 flex justify-between text-[11px] text-[#1D4ED8]">
                <span>Uploading &amp; verifying document integrity...</span>
                <span className="tabular-nums font-semibold">{uploadProgress}%</span>
              </div>
              <ProgressBar value={uploadProgress} />
            </div>
          )}

          {verificationError && (
            <div className="rounded-md border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs">
              <p className="font-semibold text-[#991B1B]">
                Upload Rejected — Document Did Not Pass Verification
              </p>
              <p className="mt-0.5 text-[11px] text-[#B91C1C]">{verificationError.message}</p>
              {verificationError.checks && (
                <ul className="mt-2.5 space-y-1.5 border-t border-[#FECACA] pt-2">
                  {verificationError.checks.map((c) => (
                    <li key={c.id} className="flex items-start gap-2 text-[11px]">
                      {c.passed ? (
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#059669]" />
                      ) : (
                        <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DC2626]" />
                      )}
                      <div>
                        <span className="font-medium text-[#0A0A0A]">{c.label}:</span>{' '}
                        <span className="text-[#4B5563]">{c.detail}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <p className="text-[11px] text-[#6B7280]">
            Every file is screened for valid format, binary signature, file integrity, and safety before approval. Passing checks does not represent government verification.
          </p>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={closeUploadModal}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="blue"
              disabled={selectedFiles.length === 0 || !uploadExpiry}
              loading={uploadMutation.isPending}
            >
              Upload {selectedFiles.length > 1 ? `${selectedFiles.length} Files` : 'File'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* New Folder Modal */}
      <Modal
        open={folderOpen}
        onClose={() => setFolderOpen(false)}
        title="Create Folder"
        description={
          currentFolderId
            ? `Creating subfolder inside "${breadcrumbs[breadcrumbs.length - 1]?.name}"`
            : 'Create a folder in My Drive'
        }
        maxWidth="max-w-md"
      >
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            createFolderMutation.mutate();
          }}
          className="space-y-4"
        >
          <div>
            <label className={labelClassName}>Folder Name</label>
            <input
              required
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="e.g., Passport Renewal 2026"
              className={inputClassName}
            />
          </div>
          <div>
            <label className={labelClassName}>Category</label>
            <select
              value={newFolderCategory}
              onChange={(e) => setNewFolderCategory(e.target.value)}
              className={inputClassName}
            >
              {DRIVE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setFolderOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" loading={createFolderMutation.isPending}>
              Create Folder
            </Button>
          </div>
        </form>
      </Modal>

      {/* Rename / Edit File Modal */}
      <Modal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Rename & Edit File Details"
        maxWidth="max-w-md"
      >
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            editFileMutation.mutate();
          }}
          className="space-y-3.5"
        >
          <div>
            <label className={labelClassName}>File Title</label>
            <input required value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className={inputClassName} />
          </div>
          <div>
            <label className={labelClassName}>Category</label>
            <select value={editCategory} onChange={(e) => setEditCategory(e.target.value)} className={inputClassName}>
              {DRIVE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClassName}>Folder</label>
            <select value={editFolderId} onChange={(e) => setEditFolderId(e.target.value)} className={inputClassName}>
              <option value="">My Drive (root)</option>
              {allFolders.map((f) => <option key={f._id} value={f._id}>{f.name}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClassName}>
              Expiry Date <span className="text-[#DC2626]">*</span>
            </label>
            <input
              type="date"
              required
              value={editExpiry}
              onChange={(e) => setEditExpiry(e.target.value)}
              className={inputClassName}
            />
          </div>
          <div>
            <label className={labelClassName}>Description</label>
            <textarea rows={2} value={editDescription} onChange={(e) => setEditDescription(e.target.value)} className={inputClassName} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setEditTarget(null)}>Cancel</Button>
            <Button type="submit" variant="primary" loading={editFileMutation.isPending}>Save Changes</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteFileMutation.mutate(deleteTarget._id)}
        title="Delete file permanently?"
        message={`"${deleteTarget?.title}" and any previous versions will be permanently removed from My Drive.`}
        confirmLabel="Delete File"
        loading={deleteFileMutation.isPending}
      />

      <ConfirmDialog
        open={Boolean(deleteFolderTarget)}
        onClose={() => setDeleteFolderTarget(null)}
        onConfirm={() => deleteFolderTarget && deleteFolderMutation.mutate(deleteFolderTarget._id)}
        title="Delete folder?"
        message={`Folder "${deleteFolderTarget?.name}" will be removed. Files inside will be safely moved up to the parent folder.`}
        confirmLabel="Remove Folder"
        loading={deleteFolderMutation.isPending}
      />
    </AppShell>
  );
}
