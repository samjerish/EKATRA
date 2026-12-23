import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Check, Plus, Trash2 } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { ProgressBar, Skeleton } from '../../components/ui/Primitives';
import { Button } from '../../components/ui/Button';
import { Modal, ConfirmDialog, inputClassName, labelClassName } from '../../components/ui/Modal';
import { useToast } from '../../context/ToastContext';
import { api, getApiErrorMessage } from '../../lib/api';
import { ChecklistItem, ChecklistStatus, GovernmentDocument } from '../../types';
import { CHECKLIST_LIFE_STAGES, formatDate } from '../../lib/constants';

interface ChecklistResponse {
  data: ChecklistItem[];
  summary: {
    total: number;
    applicable: number;
    completed: number;
    pending: number;
    notApplicable: number;
    completionPercentage: number;
  };
}

interface UnifiedRow {
  rowKey: string;
  title: string;
  categoryLabel: string;
  lifeStage: string;
  status: ChecklistStatus;
  updatedAt?: string;
  notes?: string;
  isCustom: boolean;
  slug?: string;
  documentId?: string;
  checklistId?: string;
}

const VALID_CHECKLIST_STAGES = new Set(CHECKLIST_LIFE_STAGES.map((s) => s.id));
const STAGE_LABELS = new Map<string, string>(
  CHECKLIST_LIFE_STAGES.map((s) => [s.id, s.label] as [string, string]),
);

function resolveChecklistStage(doc?: GovernmentDocument): string {
  const match = doc?.lifeStages?.find((s) => VALID_CHECKLIST_STAGES.has(s));
  return match || 'turning_18';
}

export function ChecklistPage() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [stageFilter, setStageFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ChecklistStatus>('all');
  const [addOpen, setAddOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<UnifiedRow | null>(null);

  const [customTitle, setCustomTitle] = useState('');
  const [customCategory, setCustomCategory] = useState('Personal');
  const [lifeStage, setLifeStage] = useState('turning_18');
  const [notes, setNotes] = useState('');

  const { data: checklistRes, isLoading: loadingChecklist } = useQuery<ChecklistResponse>({
    queryKey: ['checklist-all'],
    queryFn: async () => {
      const res = await api.get('/checklist');
      return { data: res.data.data, summary: res.data.summary };
    },
  });

  const { data: catalogDocs = [], isLoading: loadingDocs } = useQuery<GovernmentDocument[]>({
    queryKey: ['documents-all-simple'],
    queryFn: async () => (await api.get('/documents', { params: { limit: 100 } })).data.data,
  });

  const savedByDocId = new Map<string, ChecklistItem>();
  const customItems: ChecklistItem[] = [];
  for (const item of checklistRes?.data || []) {
    if (item.isCustom) {
      customItems.push(item);
    } else if (item.documentId?._id) {
      savedByDocId.set(item.documentId._id, item);
    }
  }

  const allRows: UnifiedRow[] = [
    ...catalogDocs.map((doc) => {
      const saved = savedByDocId.get(doc._id);
      const stageId = saved?.lifeStage || resolveChecklistStage(doc);
      return {
        rowKey: `doc_${doc._id}`,
        title: doc.name,
        categoryLabel: STAGE_LABELS.get(stageId) || doc.ageLabel || 'Citizen Document',
        lifeStage: stageId,
        status: saved?.status || 'pending',
        updatedAt: saved?.updatedAt,
        notes: saved?.notes,
        isCustom: false,
        slug: doc.slug,
        documentId: doc._id,
        checklistId: saved?._id,
      };
    }),
    ...customItems.map((c) => ({
      rowKey: `custom_${c._id}`,
      title: c.customTitle || 'Custom item',
      categoryLabel: c.customCategory || STAGE_LABELS.get(c.lifeStage) || 'Custom',
      lifeStage: c.lifeStage,
      status: c.status,
      updatedAt: c.updatedAt,
      notes: c.notes,
      isCustom: true,
      checklistId: c._id,
    })),
  ];

  const applicableRows = allRows.filter((r) => r.status !== 'not_applicable');
  const completedCount = applicableRows.filter((r) => r.status === 'completed').length;
  const pendingCount = applicableRows.filter(
    (r) => r.status === 'pending' || r.status === 'in_progress',
  ).length;
  const notApplicableCount = allRows.length - applicableRows.length;
  const completionPct =
    applicableRows.length > 0 ? Math.round((completedCount / applicableRows.length) * 100) : 0;

  const filteredRows = allRows.filter((r) => {
    if (stageFilter !== 'all' && r.lifeStage !== stageFilter) return false;
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    return true;
  });

  const setStatusMutation = useMutation({
    mutationFn: async ({ row, status }: { row: UnifiedRow; status: ChecklistStatus }) => {
      if (row.checklistId) {
        await api.patch(`/checklist/${row.checklistId}`, { status });
      } else if (row.documentId) {
        await api.post('/checklist', {
          documentId: row.documentId,
          lifeStage: row.lifeStage,
          status,
        });
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['checklist-all'] });
      qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
    },
    onError: (err) => {
      toast({ title: 'Could not update status', description: getApiErrorMessage(err), variant: 'error' });
    },
  });

  const addCustomMutation = useMutation({
    mutationFn: async () => {
      await api.post('/checklist', {
        isCustom: true,
        customTitle: customTitle.trim(),
        customCategory,
        lifeStage,
        status: 'pending',
        notes: notes.trim() || undefined,
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['checklist-all'] });
      qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
      setAddOpen(false);
      setCustomTitle('');
      setNotes('');
      toast({ title: 'Custom document added' });
    },
    onError: (err) => {
      toast({ title: 'Could not add item', description: getApiErrorMessage(err), variant: 'error' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/checklist/${id}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['checklist-all'] });
      qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
      setDeleteTarget(null);
      toast({ title: 'Custom item removed' });
    },
  });

  const isLoading = loadingChecklist || loadingDocs;

  return (
    <AppShell
      title="My Checklist"
      subtitle="Track essential documents across life stages."
      actions={
        <Button variant="blue" size="sm" onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" /> Add Custom Entry
        </Button>
      }
    >
      <div className="space-y-5">
        {/* Compact Progress Strip */}
        <section className="rounded border border-[#E8EDF2] bg-white p-4 sm:p-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="font-semibold text-[#12345A]">Overall Checklist Progress</span>
                <span className="font-bold tabular-nums text-[#12345A]">{completionPct}%</span>
              </div>
              <ProgressBar value={completionPct} className="mt-2 h-2" />
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-[#E8EDF2] pt-3 text-center sm:flex sm:gap-6 sm:border-t-0 sm:pt-0 sm:text-left">
              <div>
                <p className="text-[11px] font-semibold uppercase text-[#64748B]">Completed</p>
                <p className="text-base font-bold tabular-nums text-[#16794B]">
                  {completedCount}/{applicableRows.length}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase text-[#64748B]">Pending</p>
                <p className="text-base font-bold tabular-nums text-[#B7791F]">
                  {pendingCount}/{applicableRows.length}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase text-[#64748B]">N/A</p>
                <p className="text-base font-bold tabular-nums text-[#64748B]">
                  {notApplicableCount}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Category & Status Filters */}
        <section className="flex flex-col gap-3 rounded border border-[#E8EDF2] bg-white p-4 sm:flex-row sm:items-center">
          <div className="flex-1 sm:max-w-xs">
            <label className={labelClassName}>Category / Life Stage</label>
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className={inputClassName}
            >
              <option value="all">All Categories</option>
              {CHECKLIST_LIFE_STAGES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1 sm:max-w-xs">
            <label className={labelClassName}>Completion Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | ChecklistStatus)}
              className={inputClassName}
            >
              <option value="all">All Statuses</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="not_applicable">Not Applicable</option>
            </select>
          </div>
        </section>

        {isLoading ? (
          <Skeleton className="h-72 w-full" />
        ) : (
          <section className="rounded border border-[#E8EDF2] bg-white">
            {/* Desktop Clean Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E8EDF2] bg-[#F5F7FA] text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                  <tr>
                    <th className="px-5 py-3">Document Name</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Completion Status</th>
                    <th className="px-4 py-3">Last Updated</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EDF2]">
                  {filteredRows.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-xs text-[#64748B]">
                        No checklist entries match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    filteredRows.map((row) => {
                      const isDone = row.status === 'completed';
                      return (
                        <tr key={row.rowKey} className="hover:bg-[#F5F7FA]">
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-2.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setStatusMutation.mutate({
                                    row,
                                    status: isDone ? 'pending' : 'completed',
                                  })
                                }
                                aria-label={
                                  isDone ? `Mark ${row.title} pending` : `Mark ${row.title} completed`
                                }
                                className={`flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded border transition-colors ${
                                  isDone
                                    ? 'border-[#16794B] bg-[#16794B] text-white'
                                    : 'border-[#CBD5E1] bg-white text-transparent hover:border-[#174A7E]'
                                }`}
                              >
                                <Check className="h-3.5 w-3.5 stroke-[3]" />
                              </button>
                              <span className="font-semibold text-[#12345A]">{row.title}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-[#64748B]">{row.categoryLabel}</td>
                          <td className="px-4 py-3">
                            <select
                              aria-label={`Status for ${row.title}`}
                              value={row.status}
                              onChange={(e) =>
                                setStatusMutation.mutate({
                                  row,
                                  status: e.target.value as ChecklistStatus,
                                })
                              }
                              className="rounded border border-[#CBD5E1] bg-white px-2.5 py-1 text-xs font-medium text-[#273444]"
                            >
                              <option value="pending">Pending</option>
                              <option value="in_progress">In Progress</option>
                              <option value="completed">Completed</option>
                              <option value="not_applicable">Not Applicable</option>
                            </select>
                          </td>
                          <td className="px-4 py-3 tabular-nums text-[#64748B]">
                            {row.updatedAt ? formatDate(row.updatedAt) : '—'}
                          </td>
                          <td className="px-5 py-3 text-right">
                            <div className="inline-flex items-center gap-3">
                              {row.slug && (
                                <Link
                                  to={`/guides/${row.slug}`}
                                  className="font-semibold text-[#174A7E] hover:underline"
                                >
                                  Procedure →
                                </Link>
                              )}
                              {row.isCustom && row.checklistId && (
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(row)}
                                  className="text-[#64748B] hover:text-[#B91C1C]"
                                  aria-label={`Delete ${row.title}`}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Clean Touch Rows */}
            <div className="divide-y divide-[#E8EDF2] md:hidden">
              {filteredRows.length === 0 ? (
                <p className="px-4 py-8 text-center text-xs text-[#64748B]">
                  No checklist entries match the selected filters.
                </p>
              ) : (
                filteredRows.map((row) => {
                  const isDone = row.status === 'completed';
                  return (
                    <div key={row.rowKey} className="space-y-2.5 px-4 py-3.5">
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-start gap-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              setStatusMutation.mutate({
                                row,
                                status: isDone ? 'pending' : 'completed',
                              })
                            }
                            aria-label={`Toggle ${row.title}`}
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                              isDone
                                ? 'border-[#16794B] bg-[#16794B] text-white'
                                : 'border-[#CBD5E1] bg-white text-transparent'
                            }`}
                          >
                            <Check className="h-3.5 w-3.5 stroke-[3]" />
                          </button>
                          <div>
                            <p className="text-xs font-semibold text-[#12345A]">{row.title}</p>
                            <p className="text-[11px] text-[#64748B]">
                              {row.categoryLabel}
                              {row.updatedAt ? ` · Updated ${formatDate(row.updatedAt)}` : ''}
                            </p>
                          </div>
                        </div>
                        {row.slug && (
                          <Link
                            to={`/guides/${row.slug}`}
                            className="shrink-0 text-xs font-semibold text-[#174A7E] hover:underline"
                          >
                            Guide
                          </Link>
                        )}
                      </div>

                      <div className="flex items-center gap-2 pl-7">
                        <select
                          aria-label={`Status for ${row.title}`}
                          value={row.status}
                          onChange={(e) =>
                            setStatusMutation.mutate({
                              row,
                              status: e.target.value as ChecklistStatus,
                            })
                          }
                          className="flex-1 rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-medium text-[#273444]"
                        >
                          <option value="pending">Pending</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                          <option value="not_applicable">Not Applicable</option>
                        </select>
                        {row.isCustom && row.checklistId && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(row)}
                            className="flex h-8 w-8 items-center justify-center rounded border border-[#E8EDF2] text-[#B91C1C]"
                            aria-label={`Delete ${row.title}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        )}
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Custom Document">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!customTitle.trim()) return;
            addCustomMutation.mutate();
          }}
          className="space-y-4"
        >
          <div>
            <label className={labelClassName}>Document name</label>
            <input
              required
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="e.g., College Bonafide Certificate"
              className={inputClassName}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={labelClassName}>Category</label>
              <input
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                className={inputClassName}
              />
            </div>
            <div>
              <label className={labelClassName}>Life stage</label>
              <select
                value={lifeStage}
                onChange={(e) => setLifeStage(e.target.value)}
                className={inputClassName}
              >
                {CHECKLIST_LIFE_STAGES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className={labelClassName}>Notes (optional)</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={inputClassName}
            />
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="blue" loading={addCustomMutation.isPending}>
              Add Entry
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget?.checklistId && deleteMutation.mutate(deleteTarget.checklistId)}
        title="Remove custom checklist entry?"
        message={`"${deleteTarget?.title}" will be removed from your checklist.`}
        confirmLabel="Remove"
        loading={deleteMutation.isPending}
      />
    </AppShell>
  );
}
