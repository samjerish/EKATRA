import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Check, Plus, Trash2, ArrowRight, ChevronDown } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { Card, ProgressBar, Badge, Skeleton } from '../../components/ui/Primitives';
import { Button } from '../../components/ui/Button';
import { Modal, ConfirmDialog, inputClassName, labelClassName } from '../../components/ui/Modal';
import { useToast } from '../../context/ToastContext';
import { api, getApiErrorMessage } from '../../lib/api';
import { ChecklistItem, ChecklistStatus, GovernmentDocument } from '../../types';
import { CHECKLIST_LIFE_STAGES } from '../../lib/constants';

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
  lifeStage: string;
  status: ChecklistStatus;
  notes?: string;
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
  const [collapsedStages, setCollapsedStages] = useState<string[]>([]);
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
      return {
        rowKey: `doc_${doc._id}`,
        title: doc.name,
        lifeStage: saved?.lifeStage || resolveChecklistStage(doc),
        status: saved?.status || 'pending',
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
      lifeStage: c.lifeStage,
      status: c.status,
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

  const groupedStages = CHECKLIST_LIFE_STAGES.map((stage) => ({
    ...stage,
    rows: allRows.filter((r) => r.lifeStage === stage.id),
  })).filter((g) => g.rows.length > 0);

  const toggleStage = (id: string) => {
    setCollapsedStages((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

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
      subtitle="Tick documents you already hold across each life stage."
      actions={
        <Button variant="blue" size="sm" className="w-full sm:w-auto" onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" /> Add Custom
        </Button>
      }
    >
      <div className="space-y-4">
        {/* Progress Summary */}
        <Card className="border-[#E5E7EB] p-4 sm:p-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-xs font-medium text-[#4B5563]">Overall Progress</p>
                <span className="text-xl font-bold tabular-nums text-[#0A0A0A] sm:text-2xl">
                  {completionPct}%
                </span>
              </div>
              <ProgressBar value={completionPct} className="mt-2 h-2.5" />
            </div>

            <div className="grid grid-cols-3 gap-3 border-t border-[#E5E7EB] pt-3 text-center sm:flex sm:gap-6 sm:border-t-0 sm:pt-0 sm:text-left">
              <div>
                <p className="text-[10.5px] font-medium text-neutral-500 uppercase">Completed</p>
                <p className="text-base font-bold tabular-nums text-[#059669] sm:text-lg">
                  {completedCount}/{applicableRows.length}
                </p>
              </div>
              <div>
                <p className="text-[10.5px] font-medium text-neutral-500 uppercase">Pending</p>
                <p className="text-base font-bold tabular-nums text-[#B45309] sm:text-lg">
                  {pendingCount}/{applicableRows.length}
                </p>
              </div>
              <div>
                <p className="text-[10.5px] font-medium text-neutral-500 uppercase">N/A</p>
                <p className="text-base font-bold tabular-nums text-neutral-500 sm:text-lg">
                  {notApplicableCount}
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Collapsible Life-Stage Sections */}
        {isLoading ? (
          <Skeleton className="h-72 w-full" />
        ) : (
          <div className="space-y-3">
            {groupedStages.map((group) => {
              const isCollapsed = collapsedStages.includes(group.id);
              const doneInGroup = group.rows.filter((r) => r.status === 'completed').length;
              return (
                <Card key={group.id} className="overflow-hidden border-[#E5E7EB]">
                  <button
                    type="button"
                    onClick={() => toggleStage(group.id)}
                    className="flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-2 bg-[#F9FAFB] px-4 py-3 text-left sm:px-5"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="truncate text-sm font-semibold text-[#0A0A0A]">
                        {group.label}
                      </span>
                      <Badge className="shrink-0 border-[#E5E7EB] bg-white text-[#4B5563]">
                        {doneInGroup}/{group.rows.length}
                      </Badge>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#6B7280] transition-transform ${
                        isCollapsed ? '-rotate-90' : ''
                      }`}
                    />
                  </button>

                  {!isCollapsed && (
                    <ul className="divide-y divide-[#E5E7EB] bg-white">
                      {group.rows.map((row) => {
                        const isChecked = row.status === 'completed';
                        return (
                          <li key={row.rowKey} className="px-4 py-3.5 sm:px-5">
                            <div className="flex items-start gap-3">
                              <button
                                type="button"
                                onClick={() =>
                                  setStatusMutation.mutate({
                                    row,
                                    status: isChecked ? 'pending' : 'completed',
                                  })
                                }
                                className={`mt-0.5 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded border transition-colors ${
                                  isChecked
                                    ? 'border-[#059669] bg-[#059669] text-white'
                                    : 'border-[#9CA3AF] bg-white text-transparent hover:border-[#2563EB]'
                                }`}
                                aria-label={isChecked ? `Unmark ${row.title}` : `Tick ${row.title}`}
                              >
                                <Check className="h-4 w-4 stroke-[3]" />
                              </button>

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="break-words text-sm font-semibold text-[#0A0A0A]">
                                        {row.title}
                                      </span>
                                      {isChecked && (
                                        <Badge className="border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]">
                                          Done
                                        </Badge>
                                      )}
                                      {row.isCustom && (
                                        <Badge className="border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]">
                                          Custom
                                        </Badge>
                                      )}
                                    </div>
                                    {row.notes && (
                                      <p className="mt-0.5 break-words text-xs text-[#52525B]">
                                        {row.notes}
                                      </p>
                                    )}
                                  </div>

                                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                                    <select
                                      value={row.status}
                                      onChange={(e) =>
                                        setStatusMutation.mutate({
                                          row,
                                          status: e.target.value as ChecklistStatus,
                                        })
                                      }
                                      className="h-9 rounded-md border border-[#D1D5DB] bg-white px-2.5 text-xs font-medium text-[#111827] sm:h-8"
                                    >
                                      <option value="pending">Pending</option>
                                      <option value="in_progress">In progress</option>
                                      <option value="completed">Completed</option>
                                      <option value="not_applicable">Not applicable</option>
                                    </select>
                                    {!row.isCustom && row.slug && (
                                      <Link to={`/guides/${row.slug}`}>
                                        <Button variant="outline" size="sm">
                                          Guide <ArrowRight className="h-3 w-3" />
                                        </Button>
                                      </Link>
                                    )}
                                    {row.isCustom && row.checklistId && (
                                      <button
                                        type="button"
                                        onClick={() => setDeleteTarget(row)}
                                        className="flex h-8 w-8 items-center justify-center rounded border border-[#E5E7EB] text-neutral-400 hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                                        aria-label="Remove custom item"
                                      >
                                        <Trash2 className="h-4 w-4" />
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Custom Document">
        <div className="space-y-4">
          <div>
            <label className={labelClassName}>Document Title</label>
            <input value={customTitle} onChange={(e) => setCustomTitle(e.target.value)} placeholder="e.g., Health Insurance Policy Copy" className={inputClassName} />
          </div>
          <div>
            <label className={labelClassName}>Category</label>
            <input value={customCategory} onChange={(e) => setCustomCategory(e.target.value)} className={inputClassName} />
          </div>
          <div>
            <label className={labelClassName}>Life Stage</label>
            <select value={lifeStage} onChange={(e) => setLifeStage(e.target.value)} className={inputClassName}>
              {CHECKLIST_LIFE_STAGES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClassName}>Notes (optional)</label>
            <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className={inputClassName} />
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" className="w-full sm:w-auto" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="blue" className="w-full sm:w-auto" loading={addCustomMutation.isPending} disabled={customTitle.trim().length < 2} onClick={() => addCustomMutation.mutate()}>
              Save Document
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget?.checklistId && deleteMutation.mutate(deleteTarget.checklistId)}
        title="Remove custom document?"
        message="This removes the custom item from My Checklist without affecting files in My Drive."
        confirmLabel="Remove"
        loading={deleteMutation.isPending}
      />
    </AppShell>
  );
}
