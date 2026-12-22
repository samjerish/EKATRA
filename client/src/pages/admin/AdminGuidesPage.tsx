import { useState, FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit3, Eye, History } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppShell } from '../../components/layout/AppShell';
import { Card, Badge, Skeleton } from '../../components/ui/Primitives';
import { Button } from '../../components/ui/Button';
import { Modal, inputClassName, labelClassName } from '../../components/ui/Modal';
import { useToast } from '../../context/ToastContext';
import { api, getApiErrorMessage } from '../../lib/api';
import { ApplicationGuide } from '../../types';
import { formatDate } from '../../lib/constants';

export function AdminGuidesPage() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [editing, setEditing] = useState<ApplicationGuide | null>(null);
  const [title, setTitle] = useState('');
  const [introduction, setIntroduction] = useState('');
  const [publishedStatus, setPublishedStatus] = useState<'published' | 'draft'>('published');
  const [changeSummary, setChangeSummary] = useState('');

  const { data: guides = [], isLoading } = useQuery<ApplicationGuide[]>({
    queryKey: ['admin-guides'],
    queryFn: async () => (await api.get('/admin/guides')).data.data,
  });

  const openEdit = (g: ApplicationGuide) => {
    setEditing(g);
    setTitle(g.title);
    setIntroduction(g.introduction);
    setPublishedStatus(g.publishedStatus);
    setChangeSummary('');
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!editing) return;
      await api.put(`/admin/guides/${editing._id}`, {
        title,
        introduction,
        publishedStatus,
        lastVerifiedAt: new Date().toISOString(),
        changeSummary: changeSummary || 'Verified and updated guide details',
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-guides'] });
      qc.invalidateQueries({ queryKey: ['application-guide'] });
      setEditing(null);
      toast({ title: 'Guide updated' });
    },
    onError: (err) => {
      toast({ title: 'Update failed', description: getApiErrorMessage(err), variant: 'error' });
    },
  });

  return (
    <AppShell title="Manage Application Guides" subtitle="Publish/unpublish guides and track revision history.">
      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="p-5"><Skeleton className="h-48 w-full" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#D8E0E8] bg-[#F8FAFC] text-[11px] font-semibold text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-2.5">Guide Title</th>
                  <th className="px-4 py-2.5">Steps</th>
                  <th className="px-4 py-2.5">Version</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Last Verified</th>
                  <th className="px-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {guides.map((g) => {
                  const slug = typeof g.documentId === 'object' ? g.documentId.slug : g.documentId;
                  return (
                    <tr key={g._id} className="hover:bg-[#F8FAFC]">
                      <td className="px-4 py-3 font-semibold text-[#0B2545]">{g.title}</td>
                      <td className="px-4 py-3 text-slate-600">{g.steps.length} steps</td>
                      <td className="px-4 py-3 text-slate-600">v{g.version}</td>
                      <td className="px-4 py-3">
                        <Badge className={g.publishedStatus === 'published' ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]' : 'border-[#CBD5E1] bg-[#F1F5F9] text-[#475569]'}>
                          {g.publishedStatus}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-slate-500">{formatDate(g.lastVerifiedAt)}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link to={`/guides/${slug}`}><Button variant="ghost" size="sm"><Eye className="h-3.5 w-3.5" /></Button></Link>
                          <Button variant="outline" size="sm" onClick={() => openEdit(g)}><Edit3 className="h-3.5 w-3.5" /> Edit</Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={`Edit Guide: ${editing?.title || ''}`} maxWidth="max-w-xl">
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); saveMutation.mutate(); }} className="space-y-3.5">
          <div><label className={labelClassName}>Guide Title</label><input required value={title} onChange={(e) => setTitle(e.target.value)} className={inputClassName} /></div>
          <div><label className={labelClassName}>Introduction</label><textarea required rows={3} value={introduction} onChange={(e) => setIntroduction(e.target.value)} className={inputClassName} /></div>
          <div>
            <label className={labelClassName}>Status</label>
            <select value={publishedStatus} onChange={(e) => setPublishedStatus(e.target.value as 'published' | 'draft')} className={inputClassName}>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
          <div><label className={labelClassName}>Change Summary</label><input value={changeSummary} onChange={(e) => setChangeSummary(e.target.value)} className={inputClassName} /></div>
          {editing?.changeHistory && editing.changeHistory.length > 0 && (
            <div className="rounded border border-[#D8E0E8] bg-[#F8FAFC] p-3 text-xs">
              <p className="mb-1 flex items-center gap-1 font-semibold text-[#0B2545]"><History className="h-3.5 w-3.5" /> Update History</p>
              <ul className="space-y-1 text-slate-600">
                {editing.changeHistory.slice(-4).reverse().map((h, idx) => (
                  <li key={idx}>{formatDate(h.updatedAt)} — {h.summary}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button type="submit" variant="primary" loading={saveMutation.isPending}>Save Changes</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
