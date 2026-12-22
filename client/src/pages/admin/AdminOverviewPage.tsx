import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { FileCheck2, BookOpen, Users, Layers, ArrowRight } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { Card, Skeleton, Badge } from '../../components/ui/Primitives';
import { Button } from '../../components/ui/Button';
import { api } from '../../lib/api';
import { formatDate } from '../../lib/constants';

interface AdminOverviewData {
  stats: {
    totalDocuments: number;
    publishedDocuments: number;
    totalGuides: number;
    publishedGuides: number;
    totalCategories: number;
    totalUsers: number;
  };
  recentAuditLogs: Array<{
    _id: string;
    action: string;
    resourceType: string;
    createdAt: string;
  }>;
}

export function AdminOverviewPage() {
  const { data, isLoading } = useQuery<AdminOverviewData>({
    queryKey: ['admin-overview'],
    queryFn: async () => (await api.get('/admin/overview')).data.data,
  });

  return (
    <AppShell
      title="Administration"
      subtitle="Manage official document entries, application guides, and verification dates."
      actions={
        <div className="flex gap-2">
          <Link to="/admin/documents"><Button variant="outline" size="sm">Manage Documents</Button></Link>
          <Link to="/admin/guides"><Button variant="primary" size="sm">Manage Guides</Button></Link>
        </div>
      }
    >
      {isLoading || !data ? (
        <Skeleton className="h-48 w-full" />
      ) : (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="p-4">
              <div className="flex justify-between text-xs text-slate-600"><span>Documents</span><FileCheck2 className="h-4 w-4 text-[#1D4ED8]" /></div>
              <p className="mt-2 text-2xl font-bold text-[#0B2545]">{data.stats.totalDocuments}</p>
              <p className="text-[11px] text-slate-500">{data.stats.publishedDocuments} published</p>
            </Card>
            <Card className="p-4">
              <div className="flex justify-between text-xs text-slate-600"><span>Guides</span><BookOpen className="h-4 w-4 text-[#1D4ED8]" /></div>
              <p className="mt-2 text-2xl font-bold text-[#0B2545]">{data.stats.totalGuides}</p>
              <p className="text-[11px] text-slate-500">{data.stats.publishedGuides} published</p>
            </Card>
            <Card className="p-4">
              <div className="flex justify-between text-xs text-slate-600"><span>Categories</span><Layers className="h-4 w-4 text-slate-400" /></div>
              <p className="mt-2 text-2xl font-bold text-[#0B2545]">{data.stats.totalCategories}</p>
            </Card>
            <Card className="p-4">
              <div className="flex justify-between text-xs text-slate-600"><span>Users</span><Users className="h-4 w-4 text-slate-400" /></div>
              <p className="mt-2 text-2xl font-bold text-[#0B2545]">{data.stats.totalUsers}</p>
            </Card>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <Card className="p-5">
              <h2 className="text-sm font-semibold text-[#0B2545]">Content Management</h2>
              <div className="mt-3 space-y-2.5">
                <Link to="/admin/documents" className="flex items-center justify-between rounded border border-[#D8E0E8] p-3.5 hover:bg-[#F8FAFC]">
                  <div>
                    <p className="text-xs font-semibold text-[#0B2545]">Government Documents</p>
                    <p className="text-[11px] text-slate-500">Update official portal links, fees &amp; verification labels</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#1D4ED8]" />
                </Link>
                <Link to="/admin/guides" className="flex items-center justify-between rounded border border-[#D8E0E8] p-3.5 hover:bg-[#F8FAFC]">
                  <div>
                    <p className="text-xs font-semibold text-[#0B2545]">Application Guides</p>
                    <p className="text-[11px] text-slate-500">Publish/unpublish procedures &amp; track revision history</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#1D4ED8]" />
                </Link>
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="text-sm font-semibold text-[#0B2545]">Recent Audit Activity</h2>
              <div className="mt-3 divide-y divide-[#E2E8F0]">
                {data.recentAuditLogs.map((log) => (
                  <div key={log._id} className="flex items-center justify-between py-2 text-xs">
                    <div className="flex items-center gap-2">
                      <Badge className="border-[#CBD5E1] bg-[#F8FAFC] font-mono text-[10px] text-[#334155]">{log.action}</Badge>
                      <span className="text-slate-500">{log.resourceType}</span>
                    </div>
                    <span className="text-slate-400">{formatDate(log.createdAt)}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}
    </AppShell>
  );
}
