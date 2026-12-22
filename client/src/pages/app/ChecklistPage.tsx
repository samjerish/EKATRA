import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Check, Plus, Trash2, ArrowRight, CheckSquare } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { Card, ProgressBar, Badge, Skeleton, EmptyState } from '../../components/ui/Primitives';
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
  const [selectedStage, setSelectedStage] = useState('all');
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

  // Merge ALL government documents + user's custom items so every document name is always listed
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

  const visibleRows =
    selectedStage === 'all' ? allRows : allRows.filter((r) => r.lifeStage === selectedStage);

  const applicableRows = allRows.filter((r) => r.status !== 'not_applicable');
  const completedCount = applicableRows.filter((r) => r.status === 'completed').length;
  const pendingCount = applicableRows.filter(
    (r) => r.status === 'pending' || r.status === 'in_progress',
  ).length;
  const notApplicableCount = allRows.length - applicableRows.length;
  const completionPct =
    applicableRows.length > 0 ? Math.round((completedCount / applicableRows.length) * 100) : 0;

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
      toast({ title: 'Custom document added to My Checklist' });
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
      subtitle="All essential Indian government documents listed with tick tracking."
      actions={
        <Button variant="blue" size="sm" onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" /> Add Custom Document
        </Button>
      }
    >
      <div className="space-y-5">
        <Card className="border-[#E5E7EB] p-5">
          <div className="grid gap-5 md:grid-cols-4 md:items-center">
            <div className="md:col-span-2">
              <p className="text-xs font-medium text-[#4B5563]">Overall Completion</p>
              <div className="mt-1 flex items-baseline gap-2.5">
                <span className="text-2xl font-bold tabular-nums text-[#0A0A0A]">
                  {completionPct}%
                </span>
                <span className="text-xs text-[#4B5563]">
                  {completedCount} ticked · {pendingCount} pending
                </span>
              </div>
              <ProgressBar value={completionPct} className="mt-2.5" />
            </div>

            <div className="flex gap-6 md:col-span-2 md:justify-end">
              <div>
                <p className="text-[11px] font-medium text-neutral-500 uppercase">Total Checklist</p>
                <p className="text-lg font-bold tabular-nums text-[#0A0A0A]">{applicableRows.length}</p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-neutral-500 uppercase">Completed</p>
                <p className="text-lg font-bold tabular-nums text-[#059669]">
                  {completedCount}
                  <span className="ml-1 text-xs font-normal text-neutral-500">/{applicableRows.length}</span>
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-neutral-500 uppercase">Pending</p>
                <p className="text-lg font-bold tabular-nums text-[#B45309]">
                  {pendingCount}
                  <span className="ml-1 text-xs font-normal text-neutral-500">/{applicableRows.length}</span>
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-neutral-500 uppercase">N/A</p>
                <p className="text-lg font-bold tabular-nums text-neutral-500">{notApplicableCount}</p>
              </div>
            </div>
          </div>
        </Card>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedStage('all')}
            className={`rounded border px-3 py-1.5 text-xs font-medium cursor-pointer ${
              selectedStage === 'all'
                ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white'
                : 'border-[#D1D5DB] bg-white text-[#111827] hover:bg-[#F3F4F6]'
            }`}
          >
            All Documents ({allRows.length})
          </button>
          {CHECKLIST_LIFE_STAGES.map((stage) => (
            <button
              key={stage.id}
              type="button"
              onClick={() => setSelectedStage(stage.id)}
              className={`rounded border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                selectedStage === stage.id
                  ? 'border-[#2563EB] bg-[#2563EB] text-white'
                  : 'border-[#D1D5DB] bg-white text-[#111827] hover:bg-[#F3F4F6]'
              }`}
            >
              {stage.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <Skeleton className="h-72 w-full" />
        ) : visibleRows.length === 0 ? (
          <EmptyState
            icon={CheckSquare}
            title="No documents in this stage"
            description="Select All Documents or add a custom entry for this life stage."
            action={
              <Button variant="outline" size="sm" onClick={() => setSelectedStage('all')}>
                View All Documents
              </Button>
            }
          />
        ) : (
          <Card className="divide-y divide-[#E5E7EB] border-[#E5E7EB]">
            {visibleRows.map((row) => {
              const isChecked = row.status === 'completed';
              const stageLabel =
                CHECKLIST_LIFE_STAGES.find((s) => s.id === row.lifeStage)?.label || row.lifeStage;

              return (
                <div
                  key={row.rowKey}
                  className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between hover:bg-[#F9FAFB]"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() =>
                        setStatusMutation.mutate({
                          row,
                          status: isChecked ? 'pending' : 'completed',
                        })
                      }
                      className={`flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded border transition-colors cursor-pointer ${
                        isChecked
                          ? 'border-[#059669] bg-[#059669] text-white'
                          : 'border-[#9CA3AF] bg-white text-transparent hover:border-[#2563EB]'
                      }`}
                      aria-label={isChecked ? `Unmark ${row.title}` : `Tick ${row.title} as completed`}
                    >
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </button>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[#0A0A0A]">
                          {row.title}
                        </span>
                        {isChecked && (
                          <Badge className="border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]">
                            <Check className="h-3 w-3" /> Done
                          </Badge>
                        )}
                        <Badge className="border-[#E5E7EB] bg-[#F9FAFB] text-[#4B5563]">
                          {stageLabel}
                        </Badge>
                        {row.isCustom && (
                          <Badge className="border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]">
                            Custom
                          </Badge>
                        )}
                      </div>
                      {row.notes && <p className="mt-0.5 text-xs text-[#4B5563]">{row.notes}</p>}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <select
                      value={row.status}
                      onChange={(e) =>
                        setStatusMutation.mutate({
                          row,
                          status: e.target.value as ChecklistStatus,
                        })
                      }
                      className="rounded-md border border-[#D1D5DB] bg-white px-2.5 py-1 text-xs font-medium text-[#111827]"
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
                        className="rounded p-1.5 text-neutral-400 hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                        aria-label="Remove custom item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </Card>
        )}
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Custom Document">
        <div className="space-y-4">
          <div>
            <label className={labelClassName}>Document Title</label>
            <input
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="e.g., Health Insurance Policy Copy"
              className={inputClassName}
            />
          </div>
          <div>
            <label className={labelClassName}>Category</label>
            <input
              value={customCategory}
              onChange={(e) => setCustomCategory(e.target.value)}
              className={inputClassName}
            />
          </div>
          <div>
            <label className={labelClassName}>Life Stage</label>
            <select
              value={lifeStage}
              onChange={(e) => setLifeStage(e.target.value)}
              className={inputClassName}
            >
              {CHECKLIST_LIFE_STAGES.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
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
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button
              variant="blue"
              loading={addCustomMutation.isPending}
              disabled={customTitle.trim().length < 2}
              onClick={() => addCustomMutation.mutate()}
            >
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
