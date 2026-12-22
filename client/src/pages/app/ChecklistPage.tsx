import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  CheckSquare,
  Plus,
  Trash2,
  ArrowRight,
  Circle,
  CheckCircle2,
  Clock,
  MinusCircle,
} from 'lucide-react';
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

const STATUS_ICON = {
  completed: CheckCircle2,
  in_progress: Clock,
  pending: Circle,
  not_applicable: MinusCircle,
};

export function ChecklistPage() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [selectedStage, setSelectedStage] = useState('all');
  const [addOpen, setAddOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ChecklistItem | null>(null);

  const [mode, setMode] = useState<'catalog' | 'custom'>('catalog');
  const [selectedDocId, setSelectedDocId] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [customCategory, setCustomCategory] = useState('Personal');
  const [lifeStage, setLifeStage] = useState('turning_18');
  const [notes, setNotes] = useState('');

  const { data, isLoading } = useQuery<ChecklistResponse>({
    queryKey: ['checklist', selectedStage],
    queryFn: async () => {
      const params = selectedStage !== 'all' ? { lifeStage: selectedStage } : {};
      const res = await api.get('/checklist', { params });
      return { data: res.data.data, summary: res.data.summary };
    },
  });

  const { data: catalogDocs = [] } = useQuery<GovernmentDocument[]>({
    queryKey: ['documents-all-simple'],
    queryFn: async () => (await api.get('/documents', { params: { limit: 100 } })).data.data,
  });

  const addMutation = useMutation({
    mutationFn: async () => {
      if (mode === 'catalog') {
        await api.post('/checklist', { documentId: selectedDocId, lifeStage, status: 'pending', notes });
      } else {
        await api.post('/checklist', { isCustom: true, customTitle, customCategory, lifeStage, status: 'pending', notes });
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['checklist'] });
      qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
      setAddOpen(false);
      setCustomTitle('');
      setNotes('');
      setSelectedDocId('');
      toast({ title: 'Added to My Checklist' });
    },
    onError: (err) => {
      toast({ title: 'Could not add item', description: getApiErrorMessage(err), variant: 'error' });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: ChecklistStatus }) => {
      await api.patch(`/checklist/${id}`, { status });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['checklist'] });
      qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/checklist/${id}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['checklist'] });
      qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
      setDeleteTarget(null);
      toast({ title: 'Removed from My Checklist' });
    },
  });

  const summary = data?.summary;
  const items = data?.data || [];

  return (
    <AppShell
      title="My Checklist"
      subtitle="Track essential documents across life stages."
      actions={
        <Button variant="primary" size="sm" onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" /> Add Item
        </Button>
      }
    >
      <div className="space-y-5">
        <Card className="p-5">
          <div className="grid gap-5 md:grid-cols-4 md:items-center">
            <div className="md:col-span-2">
              <p className="text-xs font-medium text-slate-600">Overall Completion</p>
              <div className="mt-1 flex items-baseline gap-2.5">
                <span className="text-2xl font-bold tabular-nums text-[#0B2545]">
                  {summary?.completionPercentage ?? 0}%
                </span>
                <span className="text-xs text-slate-500">
                  {summary?.completed ?? 0} completed · {summary?.pending ?? 0} pending
                </span>
              </div>
              <ProgressBar value={summary?.completionPercentage ?? 0} className="mt-2.5" />
            </div>

            <div className="flex gap-6 md:col-span-2 md:justify-end">
              <div>
                <p className="text-[11px] font-medium text-slate-500 uppercase">Applicable</p>
                <p className="text-lg font-bold tabular-nums text-[#0B2545]">{summary?.applicable ?? 0}</p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-500 uppercase">Completed</p>
                <p className="text-lg font-bold tabular-nums text-[#047857]">{summary?.completed ?? 0}</p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-500 uppercase">N/A</p>
                <p className="text-lg font-bold tabular-nums text-slate-500">{summary?.notApplicable ?? 0}</p>
              </div>
            </div>
          </div>
        </Card>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedStage('all')}
            className={`rounded border px-3 py-1.5 text-xs font-medium ${
              selectedStage === 'all'
                ? 'border-[#0B2545] bg-[#0B2545] text-white'
                : 'border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F4F6F9]'
            }`}
          >
            All stages
          </button>
          {CHECKLIST_LIFE_STAGES.map((stage) => (
            <button
              key={stage.id}
              type="button"
              onClick={() => setSelectedStage(stage.id)}
              className={`rounded border px-3 py-1.5 text-xs font-medium ${
                selectedStage === stage.id
                  ? 'border-[#0B2545] bg-[#0B2545] text-white'
                  : 'border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F4F6F9]'
              }`}
            >
              {stage.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <Skeleton className="h-56 w-full" />
        ) : items.length === 0 ? (
          <EmptyState
            icon={CheckSquare}
            title="No checklist items in this stage"
            description="Add government documents or create custom entries to stay organised."
            action={
              <Button variant="primary" size="sm" onClick={() => setAddOpen(true)}>
                <Plus className="h-4 w-4" /> Add Item
              </Button>
            }
          />
        ) : (
          <Card className="divide-y divide-[#E2E8F0]">
            {items.map((item) => {
              const title = item.isCustom ? item.customTitle : item.documentId?.name || 'Document';
              const stageLabel = CHECKLIST_LIFE_STAGES.find((s) => s.id === item.lifeStage)?.label || item.lifeStage;
              const StatusIcon = STATUS_ICON[item.status];
              return (
                <div key={item._id} className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        updateStatusMutation.mutate({
                          id: item._id,
                          status: item.status === 'completed' ? 'pending' : 'completed',
                        })
                      }
                      className={`mt-0.5 shrink-0 ${
                        item.status === 'completed' ? 'text-[#047857]' : 'text-slate-400 hover:text-[#1D4ED8]'
                      }`}
                      aria-label={`Toggle completion for ${title}`}
                    >
                      <StatusIcon className="h-5 w-5" />
                    </button>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-sm font-semibold ${item.status === 'completed' || item.status === 'not_applicable' ? 'text-slate-400 line-through' : 'text-[#0B2545]'}`}>
                          {title}
                        </span>
                        <Badge className="border-[#CBD5E1] bg-[#F8FAFC] text-[#334155]">{stageLabel}</Badge>
                        {item.isCustom && <Badge className="border-[#BFDBFE] bg-[#EFF6FF] text-[#1E40AF]">Custom</Badge>}
                      </div>
                      {item.notes && <p className="mt-0.5 text-xs text-slate-500">{item.notes}</p>}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <select
                      value={item.status}
                      onChange={(e) => updateStatusMutation.mutate({ id: item._id, status: e.target.value as ChecklistStatus })}
                      className="rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1 text-xs font-medium text-[#334155]"
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In progress</option>
                      <option value="completed">Completed</option>
                      <option value="not_applicable">Not applicable</option>
                    </select>
                    {!item.isCustom && item.documentId?.slug && (
                      <Link to={`/guides/${item.documentId.slug}`}>
                        <Button variant="outline" size="sm">
                          Guide <ArrowRight className="h-3 w-3" />
                        </Button>
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="rounded p-1.5 text-slate-400 hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </Card>
        )}
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Checklist Item">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-1.5 rounded-md border border-[#CBD5E1] bg-[#F8FAFC] p-1">
            <button
              type="button"
              onClick={() => setMode('catalog')}
              className={`rounded py-1.5 text-xs font-semibold ${mode === 'catalog' ? 'bg-white text-[#0B2545] shadow-xs' : 'text-slate-500'}`}
            >
              From Directory
            </button>
            <button
              type="button"
              onClick={() => setMode('custom')}
              className={`rounded py-1.5 text-xs font-semibold ${mode === 'custom' ? 'bg-white text-[#0B2545] shadow-xs' : 'text-slate-500'}`}
            >
              Custom Entry
            </button>
          </div>

          {mode === 'catalog' ? (
            <div>
              <label className={labelClassName}>Government Document</label>
              <select value={selectedDocId} onChange={(e) => setSelectedDocId(e.target.value)} className={inputClassName}>
                <option value="">Select a document...</option>
                {catalogDocs.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className={labelClassName}>Document Title</label>
                <input value={customTitle} onChange={(e) => setCustomTitle(e.target.value)} placeholder="e.g., Health Insurance Policy" className={inputClassName} />
              </div>
              <div>
                <label className={labelClassName}>Category</label>
                <input value={customCategory} onChange={(e) => setCustomCategory(e.target.value)} className={inputClassName} />
              </div>
            </div>
          )}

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

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              loading={addMutation.isPending}
              disabled={mode === 'catalog' ? !selectedDocId : customTitle.trim().length < 2}
              onClick={() => addMutation.mutate()}
            >
              Save Item
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget._id)}
        title="Remove checklist item?"
        message="This removes the item from My Checklist without deleting files in My Drive."
        confirmLabel="Remove"
        loading={deleteMutation.isPending}
      />
    </AppShell>
  );
}
