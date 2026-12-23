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
import { AGE_GROUPS, CHECKLIST_LIFE_STAGES } from '../../lib/constants';

interface ChecklistResponse {
  data: ChecklistItem[];
}

interface UnifiedRow {
  rowKey: string;
  title: string;
  ageGroup: string;
  ageLabel: string;
  ageSortOrder: number;
  lifeStage: string;
  status: ChecklistStatus;
  isCustom: boolean;
  slug?: string;
  documentId?: string;
  checklistId?: string;
}

const VALID_CHECKLIST_STAGES = new Set(CHECKLIST_LIFE_STAGES.map((s) => s.id));

function resolveChecklistStage(doc?: GovernmentDocument): string {
  const match = doc?.lifeStages?.find((s) => VALID_CHECKLIST_STAGES.has(s));
  return match || 'turning_18';
}

export function ChecklistPage() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [ageFilter, setAgeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'pending'>('all');
  const [addOpen, setAddOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<UnifiedRow | null>(null);

  const [customTitle, setCustomTitle] = useState('');
  const [lifeStage, setLifeStage] = useState('turning_18');

  const { data: checklistRes, isLoading: loadingChecklist } = useQuery<ChecklistResponse>({
    queryKey: ['checklist-all'],
    queryFn: async () => {
      const res = await api.get('/checklist');
      return { data: res.data.data };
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
    ...catalogDocs
      .slice()
      .sort((a, b) => (a.ageSortOrder ?? 99) - (b.ageSortOrder ?? 99))
      .map((doc) => {
        const saved = savedByDocId.get(doc._id);
        return {
          rowKey: `doc_${doc._id}`,
          title: doc.name,
          ageGroup: doc.ageGroup || '18_plus',
          ageLabel: doc.ageLabel || '18+ Years',
          ageSortOrder: doc.ageSortOrder ?? 99,
          lifeStage: saved?.lifeStage || resolveChecklistStage(doc),
          status: saved?.status || 'pending',
          isCustom: false,
          slug: doc.slug,
          documentId: doc._id,
          checklistId: saved?._id,
        };
      }),
    ...customItems.map((c) => ({
      rowKey: `custom_${c._id}`,
      title: c.customTitle || 'Custom item',
      ageGroup: 'custom',
      ageLabel: 'Custom Entry',
      ageSortOrder: 999,
      lifeStage: c.lifeStage,
      status: c.status,
      isCustom: true,
      checklistId: c._id,
    })),
  ];

  const completedCount = allRows.filter((r) => r.status === 'completed').length;
  const pendingCount = allRows.length - completedCount;
  const completionPct =
    allRows.length > 0 ? Math.round((completedCount / allRows.length) * 100) : 0;

  const filteredRows = allRows.filter((r) => {
    if (ageFilter !== 'all' && r.ageGroup !== ageFilter) return false;
    if (statusFilter === 'completed' && r.status !== 'completed') return false;
    if (statusFilter === 'pending' && r.status === 'completed') return false;
    return true;
  });

  const groupedByAge = [
    ...AGE_GROUPS.map((g) => ({
      id: g.id,
      label: g.label,
      rows: filteredRows.filter((r) => r.ageGroup === g.id),
    })),
    {
      id: 'custom',
      label: 'Custom Entries',
      rows: filteredRows.filter((r) => r.ageGroup === 'custom'),
    },
  ].filter((g) => g.rows.length > 0);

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
        lifeStage,
        status: 'pending',
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['checklist-all'] });
      qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
      setAddOpen(false);
      setCustomTitle('');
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
      subtitle="All essential Indian documents arranged in age order."
      actions={
        <Button variant="blue" size="sm" onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" /> Add Custom
        </Button>
      }
    >
      <div className="space-y-5">
        {/* Progress Summary */}
        <section className="rounded border border-[#E8EDF2] bg-white p-4 sm:p-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="font-semibold text-[#12345A]">Overall Checklist Progress</span>
                <span className="font-bold tabular-nums text-[#12345A]">{completionPct}%</span>
              </div>
              <ProgressBar value={completionPct} className="mt-2 h-2" />
            </div>

            <div className="flex items-center gap-6 border-t border-[#E8EDF2] pt-3 md:border-t-0 md:pt-0">
              <div>
                <p className="text-[11px] font-semibold uppercase text-[#64748B]">Completed</p>
                <p className="text-base font-bold tabular-nums text-[#16794B]">
                  {completedCount}/{allRows.length}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase text-[#64748B]">Pending</p>
                <p className="text-base font-bold tabular-nums text-[#B7791F]">
                  {pendingCount}/{allRows.length}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Age-Group & Status Filters */}
        <section className="rounded border border-[#E8EDF2] bg-white p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible">
              <button
                type="button"
                onClick={() => setAgeFilter('all')}
                className={`shrink-0 cursor-pointer rounded border px-3 py-1.5 text-xs font-medium ${
                  ageFilter === 'all'
                    ? 'border-[#12345A] bg-[#12345A] text-white'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F5F7FA]'
                }`}
              >
                All Ages
              </button>
              {AGE_GROUPS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setAgeFilter(g.id)}
                  className={`shrink-0 cursor-pointer rounded border px-3 py-1.5 text-xs font-medium ${
                    ageFilter === g.id
                      ? 'border-[#174A7E] bg-[#174A7E] text-white'
                      : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F5F7FA]'
                  }`}
                >
                  {g.shortLabel}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by completion status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'completed' | 'pending')}
              className="w-full rounded border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-medium text-[#273444] sm:w-44"
            >
              <option value="all">All Statuses</option>
              <option value="completed">Completed Only</option>
              <option value="pending">Pending Only</option>
            </select>
          </div>
        </section>

        {isLoading ? (
          <Skeleton className="h-72 w-full" />
        ) : groupedByAge.length === 0 ? (
          <div className="rounded border border-[#E8EDF2] bg-white px-5 py-8 text-center text-xs text-[#64748B]">
            No checklist documents match the selected filter.
          </div>
        ) : (
          <div className="space-y-5">
            {groupedByAge.map((group) => (
              <section key={group.id} className="rounded border border-[#E8EDF2] bg-white">
                <div className="flex items-center justify-between border-b border-[#E8EDF2] bg-[#F5F7FA] px-4 py-2.5 sm:px-5">
                  <h2 className="text-xs font-bold uppercase tracking-[0.06em] text-[#12345A]">
                    {group.label}
                  </h2>
                  <span className="text-xs tabular-nums text-[#64748B]">
                    {group.rows.filter((r) => r.status === 'completed').length}/{group.rows.length} done
                  </span>
                </div>

                <div className="divide-y divide-[#E8EDF2]">
                  {group.rows.map((row) => {
                    const isDone = row.status === 'completed';
                    return (
                      <div
                        key={row.rowKey}
                        className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5 hover:bg-[#F5F7FA]"
                      >
                        <div className="flex min-w-0 items-center gap-3">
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

                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-[#12345A] sm:text-sm">
                              {row.title}
                            </p>
                            <p className="text-[11px] text-[#64748B]">{row.ageLabel}</p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          {row.slug && (
                            <Link
                              to={`/guides/${row.slug}`}
                              className="rounded border border-[#CBD5E1] bg-white px-2.5 py-1 text-[11.5px] font-semibold text-[#174A7E] hover:border-[#174A7E] hover:bg-[#F5F7FA]"
                            >
                              Procedure →
                            </Link>
                          )}
                          {row.isCustom && row.checklistId && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(row)}
                              className="rounded border border-[#FECACA] p-1 text-[#B91C1C] hover:bg-[#FEF2F2]"
                              aria-label={`Delete ${row.title}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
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
