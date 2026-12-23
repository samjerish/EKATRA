import { useState, FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Bell, Plus, CheckCheck, Trash2, Check, Calendar } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { Card, Badge, Skeleton, EmptyState } from '../../components/ui/Primitives';
import { Button } from '../../components/ui/Button';
import { Modal, inputClassName, labelClassName } from '../../components/ui/Modal';
import { useToast } from '../../context/ToastContext';
import { api, getApiErrorMessage } from '../../lib/api';
import { NotificationItem } from '../../types';
import { formatDate } from '../../lib/constants';

export function NotificationsPage() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [notificationType, setNotificationType] = useState('custom');
  const [scheduledAt, setScheduledAt] = useState(() =>
    new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
  );

  const { data, isLoading } = useQuery<{ data: NotificationItem[]; unreadCount: number }>({
    queryKey: ['notifications'],
    queryFn: async () => (await api.get('/notifications')).data,
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      await api.post('/notifications', {
        title,
        message,
        notificationType,
        scheduledAt: new Date(scheduledAt).toISOString(),
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
      qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
      setModalOpen(false);
      setTitle('');
      setMessage('');
      toast({ title: 'Reminder scheduled' });
    },
    onError: (err) => {
      toast({ title: 'Could not save reminder', description: getApiErrorMessage(err), variant: 'error' });
    },
  });

  const markReadMutation = useMutation({
    mutationFn: async (id: string) => { await api.patch(`/notifications/${id}/read`); },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
      qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
    },
  });

  const markAllMutation = useMutation({
    mutationFn: async () => { await api.patch('/notifications/read-all'); },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
      qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
      toast({ title: 'All reminders marked read' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => { await api.delete(`/notifications/${id}`); },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
      qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
    },
  });

  const items = data?.data || [];

  return (
    <AppShell
      title="Notifications"
      subtitle="Renewal alerts, checklist reminders, and custom follow-ups."
      actions={
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          {Boolean(data?.unreadCount) && (
            <Button variant="outline" size="sm" className="flex-1 sm:flex-none" onClick={() => markAllMutation.mutate()}>
              <CheckCheck className="h-3.5 w-3.5" /> Mark all read
            </Button>
          )}
          <Button variant="primary" size="sm" className="flex-1 sm:flex-none" onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" /> New Reminder
          </Button>
        </div>
      }
    >
      {isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description="Schedule a custom reminder or add an expiry date to a file in My Drive."
          action={
            <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>
              <Plus className="h-4 w-4" /> Create Reminder
            </Button>
          }
        />
      ) : (
        <Card className="divide-y divide-[#E2E8F0]">
          {items.map((item) => {
            const isUnread = !item.readAt;
            return (
              <div
                key={item._id}
                className={`flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between ${
                  isUnread ? 'border-l-[3px] border-l-[#1D4ED8] bg-white' : 'bg-[#F8FAFC] opacity-80'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[#0B2545]">{item.title}</span>
                    <Badge className="border-[#CBD5E1] bg-[#F8FAFC] text-[#334155] capitalize">
                      {item.notificationType.replace(/_/g, ' ')}
                    </Badge>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1D4ED8]">
                      <Calendar className="h-3 w-3" /> {formatDate(item.scheduledAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{item.message}</p>
                  {item.relatedDocumentId?.slug && (
                    <Link
                      to={`/whats-needed/${item.relatedDocumentId.slug}`}
                      className="mt-2 inline-flex items-center rounded border border-[#174A7E] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#174A7E] hover:bg-[#F5F7FA]"
                    >
                      View Updated Requirements →
                    </Link>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {isUnread && (
                    <Button variant="outline" size="sm" onClick={() => markReadMutation.mutate(item._id)}>
                      <Check className="h-3.5 w-3.5" /> Mark read
                    </Button>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteMutation.mutate(item._id)}
                    className="rounded p-1.5 text-slate-400 hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                    aria-label="Delete reminder"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </Card>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Schedule a Reminder">
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="space-y-4"
        >
          <div>
            <label className={labelClassName}>Title</label>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Renew Driving Licence" className={inputClassName} />
          </div>
          <div>
            <label className={labelClassName}>Type</label>
            <select value={notificationType} onChange={(e) => setNotificationType(e.target.value)} className={inputClassName}>
              <option value="custom">Custom reminder</option>
              <option value="expiry_reminder">Expiry reminder</option>
              <option value="renewal_reminder">Renewal reminder</option>
              <option value="checklist_reminder">Checklist follow-up</option>
              <option value="follow_up">Application follow-up</option>
            </select>
          </div>
          <div>
            <label className={labelClassName}>Reminder Date</label>
            <input required type="date" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} className={inputClassName} />
          </div>
          <div>
            <label className={labelClassName}>Message</label>
            <textarea required rows={3} value={message} onChange={(e) => setMessage(e.target.value)} className={inputClassName} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" loading={createMutation.isPending}>Save Reminder</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
