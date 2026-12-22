import { useState, FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit3, ExternalLink } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { Card, Badge, Skeleton } from '../../components/ui/Primitives';
import { Button } from '../../components/ui/Button';
import { Modal, inputClassName, labelClassName } from '../../components/ui/Modal';
import { useToast } from '../../context/ToastContext';
import { api, getApiErrorMessage } from '../../lib/api';
import { DocumentCategory, GovernmentDocument, VerificationLabel } from '../../types';
import { formatDate, getVerificationMeta } from '../../lib/constants';

export function AdminDocumentsPage() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GovernmentDocument | null>(null);

  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [issuingAuthority, setIssuingAuthority] = useState('');
  const [description, setDescription] = useState('');
  const [purpose, setPurpose] = useState('');
  const [fees, setFees] = useState('');
  const [officialApplicationUrl, setOfficialApplicationUrl] = useState('');
  const [verificationStatus, setVerificationStatus] = useState<VerificationLabel>('partially_verified');
  const [publishedStatus, setPublishedStatus] = useState<'published' | 'draft'>('published');

  const { data: docs = [], isLoading } = useQuery<GovernmentDocument[]>({
    queryKey: ['admin-documents'],
    queryFn: async () => (await api.get('/admin/documents')).data.data,
  });

  const { data: categories = [] } = useQuery<DocumentCategory[]>({
    queryKey: ['document-categories'],
    queryFn: async () => (await api.get('/documents/categories')).data.data,
  });

  const openCreate = () => {
    setEditing(null);
    setName('');
    setCategoryId(categories[0]?._id || '');
    setIssuingAuthority('');
    setDescription('');
    setPurpose('');
    setFees('Requires verification on official portal');
    setOfficialApplicationUrl('');
    setVerificationStatus('requires_verification');
    setPublishedStatus('published');
    setModalOpen(true);
  };

  const openEdit = (doc: GovernmentDocument) => {
    setEditing(doc);
    setName(doc.name);
    setCategoryId(typeof doc.categoryId === 'object' ? doc.categoryId._id : doc.categoryId);
    setIssuingAuthority(doc.issuingAuthority);
    setDescription(doc.description);
    setPurpose(doc.purpose);
    setFees(doc.fees);
    setOfficialApplicationUrl(doc.officialApplicationUrl || '');
    setVerificationStatus(doc.verificationStatus);
    setPublishedStatus(doc.publishedStatus);
    setModalOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        name,
        categoryId,
        issuingAuthority,
        description,
        purpose,
        fees,
        officialApplicationUrl: officialApplicationUrl || undefined,
        verificationStatus,
        publishedStatus,
        lastVerifiedAt: new Date().toISOString(),
      };
      if (editing) await api.put(`/admin/documents/${editing._id}`, payload);
      else await api.post('/admin/documents', payload);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-documents'] });
      qc.invalidateQueries({ queryKey: ['documents'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
      setModalOpen(false);
      toast({ title: editing ? 'Document updated' : 'Document created' });
    },
    onError: (err) => {
      toast({ title: 'Save failed', description: getApiErrorMessage(err), variant: 'error' });
    },
  });

  return (
    <AppShell
      title="Manage Government Documents"
      subtitle="Administer official metadata, links, fees & verification dates."
      actions={
        <Button variant="primary" size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Document
        </Button>
      }
    >
      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="p-5"><Skeleton className="h-48 w-full" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#D8E0E8] bg-[#F8FAFC] text-[11px] font-semibold text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-2.5">Document</th>
                  <th className="px-4 py-2.5">Category</th>
                  <th className="px-4 py-2.5">Verification</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Last Verified</th>
                  <th className="px-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {docs.map((doc) => {
                  const verification = getVerificationMeta(doc.verificationStatus);
                  return (
                    <tr key={doc._id} className="hover:bg-[#F8FAFC]">
                      <td className="px-4 py-3 font-semibold text-[#0B2545]">{doc.name}</td>
                      <td className="px-4 py-3 text-slate-600">{typeof doc.categoryId === 'object' ? doc.categoryId.name : '—'}</td>
                      <td className="px-4 py-3"><Badge className={verification.className}>{verification.label}</Badge></td>
                      <td className="px-4 py-3"><Badge className={doc.publishedStatus === 'published' ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]' : 'border-[#CBD5E1] bg-[#F1F5F9] text-[#475569]'}>{doc.publishedStatus}</Badge></td>
                      <td className="px-4 py-3 text-slate-500">{formatDate(doc.lastVerifiedAt)}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {doc.officialApplicationUrl && (
                            <a href={doc.officialApplicationUrl} target="_blank" rel="noopener noreferrer" className="rounded p-1.5 text-slate-500 hover:bg-[#EEF2F6] hover:text-[#1D4ED8]">
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                          <Button variant="outline" size="sm" onClick={() => openEdit(doc)}>
                            <Edit3 className="h-3.5 w-3.5" /> Edit
                          </Button>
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit: ${editing.name}` : 'Add Government Document'} maxWidth="max-w-xl">
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); saveMutation.mutate(); }} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className={labelClassName}>Name</label><input required value={name} onChange={(e) => setName(e.target.value)} className={inputClassName} /></div>
            <div>
              <label className={labelClassName}>Category</label>
              <select required value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={inputClassName}>
                {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div><label className={labelClassName}>Issuing Authority</label><input required value={issuingAuthority} onChange={(e) => setIssuingAuthority(e.target.value)} className={inputClassName} /></div>
          <div><label className={labelClassName}>Description</label><textarea required rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className={inputClassName} /></div>
          <div><label className={labelClassName}>Purpose</label><textarea required rows={2} value={purpose} onChange={(e) => setPurpose(e.target.value)} className={inputClassName} /></div>
          <div><label className={labelClassName}>Published Fees</label><input required value={fees} onChange={(e) => setFees(e.target.value)} className={inputClassName} /></div>
          <div><label className={labelClassName}>Official Portal URL (.gov.in)</label><input type="url" value={officialApplicationUrl} onChange={(e) => setOfficialApplicationUrl(e.target.value)} className={inputClassName} /></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={labelClassName}>Verification Label</label>
              <select value={verificationStatus} onChange={(e) => setVerificationStatus(e.target.value as VerificationLabel)} className={inputClassName}>
                <option value="verified_source">Verified official source</option>
                <option value="partially_verified">State rules vary</option>
                <option value="requires_verification">Verify on portal</option>
              </select>
            </div>
            <div>
              <label className={labelClassName}>Status</label>
              <select value={publishedStatus} onChange={(e) => setPublishedStatus(e.target.value as 'published' | 'draft')} className={inputClassName}>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" loading={saveMutation.isPending}>{editing ? 'Save Changes' : 'Create Document'}</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
