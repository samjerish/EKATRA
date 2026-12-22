import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  HardDrive,
  CheckSquare,
  Clock,
  Bell,
  Upload,
  FileText,
  ListChecks,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { Card, Badge, Skeleton, EmptyState } from '../../components/ui/Primitives';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { DashboardSummary } from '../../types';
import { formatDate, formatBytes, getVaultStatusMeta } from '../../lib/constants';

export function DashboardPage() {
  const { user } = useAuth();
  const { data, isLoading, isError } = useQuery<DashboardSummary>({
    queryKey: ['dashboard-summary'],
    queryFn: async () => (await api.get('/users/dashboard')).data.data,
  });

  return (
    <AppShell
      title={`Welcome, ${user?.fullName || 'Citizen'}`}
      subtitle={`${user?.state || 'India'} · Personal documentation summary`}
    >
      {isLoading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
            {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-24 w-full" />)}
          </div>
          <Skeleton className="h-44 w-full" />
        </div>
      ) : isError || !data ? (
        <EmptyState
          icon={AlertTriangle}
          title="Unable to load dashboard"
          description="Please check that the backend API is running and refresh the page."
        />
      ) : (
        <div className="space-y-5">
          {/* Compact 2×2 Mobile / 4-col Desktop Stats */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
            <Card className="p-3.5 sm:p-4">
              <div className="flex items-start justify-between gap-2 text-[11px] font-medium text-slate-600 sm:text-xs">
                <span className="leading-snug">My Drive files</span>
                <HardDrive className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
              </div>
              <p className="mt-2 text-xl font-bold tabular-nums text-[#0B2545] sm:text-2xl">
                {data.stats.vaultCount}
              </p>
              <Link to="/drive" className="mt-1 inline-block text-[11px] font-medium text-[#1D4ED8] hover:underline">
                Open Drive →
              </Link>
            </Card>

            <Card className="p-3.5 sm:p-4">
              <div className="flex items-start justify-between gap-2 text-[11px] font-medium text-slate-600 sm:text-xs">
                <span className="leading-snug">Completed</span>
                <CheckSquare className="h-4 w-4 shrink-0 text-[#047857]" />
              </div>
              <p className="mt-2 text-xl font-bold tabular-nums text-[#0B2545] sm:text-2xl">
                {data.stats.completed}/{data.stats.totalRequired}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                {data.stats.completionPercentage}% completed
              </p>
            </Card>

            <Card className="p-3.5 sm:p-4">
              <div className="flex items-start justify-between gap-2 text-[11px] font-medium text-slate-600 sm:text-xs">
                <span className="leading-snug">Pending</span>
                <Clock className="h-4 w-4 shrink-0 text-[#B45309]" />
              </div>
              <p className="mt-2 text-xl font-bold tabular-nums text-[#0B2545] sm:text-2xl">
                {data.stats.pending}/{data.stats.totalRequired}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                {data.stats.totalRequired > 0
                  ? Math.round((data.stats.pending / data.stats.totalRequired) * 100)
                  : 0}% remaining
              </p>
            </Card>

            <Card className="p-3.5 sm:p-4">
              <div className="flex items-start justify-between gap-2 text-[11px] font-medium text-slate-600 sm:text-xs">
                <span className="leading-snug">Expiry alerts</span>
                <Bell className="h-4 w-4 shrink-0 text-[#B91C1C]" />
              </div>
              <p className="mt-2 text-xl font-bold tabular-nums text-[#0B2545] sm:text-2xl">
                {data.stats.expiringSoon + data.stats.expired}
              </p>
              <Link to="/notifications" className="mt-1 inline-block text-[11px] font-medium text-[#1D4ED8] hover:underline">
                {data.stats.unreadNotificationsCount} unread →
              </Link>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card className="p-4">
            <h2 className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              Quick Actions
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              <Link to="/drive?upload=1">
                <Button variant="primary" className="w-full justify-start">
                  <Upload className="h-4 w-4 shrink-0" />
                  <span className="truncate">Upload Document</span>
                </Button>
              </Link>
              <Link to="/documents">
                <Button variant="outline" className="w-full justify-start">
                  <FileText className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
                  <span className="truncate">Government Documents</span>
                </Button>
              </Link>
              <Link to="/checklist">
                <Button variant="outline" className="w-full justify-start">
                  <CheckSquare className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
                  <span className="truncate">View My Checklist</span>
                </Button>
              </Link>
              <Link to="/whats-needed">
                <Button variant="blue" className="w-full justify-start">
                  <ListChecks className="h-4 w-4 shrink-0" />
                  <span className="truncate">Find What's Needed</span>
                </Button>
              </Link>
            </div>
          </Card>

          <div className="grid gap-5 lg:grid-cols-12">
            {/* Recently Uploaded Files */}
            <Card className="min-w-0 lg:col-span-7">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3 sm:px-5 sm:py-3.5">
                <h2 className="text-sm font-semibold text-[#0B2545]">Recently Uploaded</h2>
                <Link to="/drive" className="text-xs font-medium text-[#1D4ED8] hover:underline">
                  My Drive
                </Link>
              </div>
              {data.recentDocuments.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <p className="text-xs text-slate-500">No files uploaded to My Drive yet.</p>
                  <Link to="/drive?upload=1" className="mt-3 inline-block">
                    <Button variant="outline" size="sm">
                      <Upload className="h-3.5 w-3.5" />
                      Upload First File
                    </Button>
                  </Link>
                </div>
              ) : (
                <>
                  {/* Mobile stacked cards */}
                  <ul className="divide-y divide-[#E2E8F0] md:hidden">
                    {data.recentDocuments.map((doc) => {
                      const status = getVaultStatusMeta(doc.verificationStatus);
                      return (
                        <li key={doc._id} className="px-4 py-3">
                          <Link
                            to={`/vault/${doc._id}`}
                            className="block break-words text-sm font-semibold text-[#0B2545] hover:text-[#1D4ED8]"
                          >
                            {doc.title}
                          </Link>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                            <span className="font-mono font-medium text-[#334155]">
                              {doc.fileExtension || 'FILE'}
                            </span>
                            <span>· {formatBytes(doc.fileSize)}</span>
                            <span>· {formatDate(doc.uploadedAt)}</span>
                          </div>
                          <div className="mt-2">
                            <Badge className={status.className}>{status.label}</Badge>
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Desktop table */}
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold text-slate-500 uppercase">
                        <tr>
                          <th className="px-5 py-2.5">File</th>
                          <th className="px-4 py-2.5">Format</th>
                          <th className="px-4 py-2.5">Size</th>
                          <th className="px-4 py-2.5">Status</th>
                          <th className="px-5 py-2.5 text-right">Uploaded</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {data.recentDocuments.map((doc) => {
                          const status = getVaultStatusMeta(doc.verificationStatus);
                          return (
                            <tr key={doc._id} className="hover:bg-[#F8FAFC]">
                              <td className="px-5 py-3 font-medium text-[#0B2545]">
                                <Link to={`/vault/${doc._id}`} className="hover:underline">
                                  {doc.title}
                                </Link>
                              </td>
                              <td className="px-4 py-3 text-slate-600">{doc.fileExtension || 'FILE'}</td>
                              <td className="px-4 py-3 tabular-nums text-slate-600">{formatBytes(doc.fileSize)}</td>
                              <td className="px-4 py-3">
                                <Badge className={status.className}>{status.label}</Badge>
                              </td>
                              <td className="px-5 py-3 text-right text-slate-500">{formatDate(doc.uploadedAt)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </Card>

            {/* Upcoming Reminders */}
            <Card className="min-w-0 lg:col-span-5">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3 sm:px-5 sm:py-3.5">
                <h2 className="text-sm font-semibold text-[#0B2545]">Upcoming Reminders</h2>
                <Link to="/notifications" className="text-xs font-medium text-[#1D4ED8] hover:underline">
                  View all
                </Link>
              </div>
              {data.upcomingReminders.length === 0 ? (
                <p className="px-4 py-8 text-center text-xs text-slate-500">
                  No upcoming reminders right now.
                </p>
              ) : (
                <ul className="divide-y divide-[#E2E8F0]">
                  {data.upcomingReminders.map((rem) => (
                    <li key={rem._id} className="px-4 py-3 sm:px-5 sm:py-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <p className="break-words text-xs font-semibold text-[#0B2545]">{rem.title}</p>
                        <span className="shrink-0 text-[11px] font-medium text-[#1D4ED8]">
                          {formatDate(rem.scheduledAt)}
                        </span>
                      </div>
                      <p className="mt-1 break-words text-[11.5px] leading-relaxed text-slate-600">
                        {rem.message}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          {/* Recommended Documents */}
          <Card>
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3 sm:px-5 sm:py-3.5">
              <h2 className="text-sm font-semibold text-[#0B2545]">Recommended Documents</h2>
              <Link to="/profile" className="text-xs font-medium text-[#1D4ED8] hover:underline">
                Update profile
              </Link>
            </div>
            {data.recommendations.length === 0 ? (
              <p className="px-4 py-6 text-xs text-slate-500">
                All current suggestions are already tracked in your checklist.
              </p>
            ) : (
              <div className="divide-y divide-[#E2E8F0]">
                {data.recommendations.map((rec) => (
                  <div
                    key={rec._id}
                    className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                  >
                    <div className="min-w-0">
                      <p className="break-words text-sm font-semibold text-[#0B2545]">
                        {rec.documentId.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600">{rec.reason}</p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <Link to={`/whats-needed/${rec.documentId.slug}`} className="flex-1 sm:flex-none">
                        <Button variant="outline" size="sm" className="w-full sm:w-auto">
                          What's Needed
                        </Button>
                      </Link>
                      <Link to={`/guides/${rec.documentId.slug}`} className="flex-1 sm:flex-none">
                        <Button variant="primary" size="sm" className="w-full sm:w-auto">
                          Guide <ArrowRight className="h-3 w-3" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </AppShell>
  );
}
