import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { Badge, Skeleton, EmptyState } from '../../components/ui/Primitives';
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
      subtitle={
        data
          ? `Documentation status (${user?.state || 'India'}): ${data.stats.completed} of ${data.stats.totalRequired} checklist documents completed (${data.stats.completionPercentage}%), ${data.stats.vaultCount} files in My Drive.`
          : `${user?.state || 'India'} · Citizen documentation portal`
      }
    >
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      ) : isError || !data ? (
        <EmptyState
          icon={AlertTriangle}
          title="Unable to load dashboard"
          description="Please verify that the backend server is running and refresh the page."
        />
      ) : (
        <div className="space-y-6">
          {/* Numerical Status Summary Strip */}
          <section className="rounded border border-[#E8EDF2] bg-white">
            <div className="grid grid-cols-2 divide-x divide-y divide-[#E8EDF2] sm:grid-cols-4 sm:divide-y-0">
              <div className="p-4 sm:p-5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                  My Documents
                </p>
                <p className="mt-1.5 text-2xl font-bold tabular-nums text-[#12345A]">
                  {data.stats.vaultCount}
                </p>
                <Link to="/drive" className="mt-1 inline-block text-xs font-medium text-[#174A7E] hover:underline">
                  Open My Drive →
                </Link>
              </div>

              <div className="p-4 sm:p-5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                  Required Documents
                </p>
                <p className="mt-1.5 text-2xl font-bold tabular-nums text-[#12345A]">
                  {data.stats.completed}/{data.stats.totalRequired}
                </p>
                <p className="mt-1 text-xs text-[#16794B] font-medium">
                  {data.stats.completionPercentage}% completed
                </p>
              </div>

              <div className="p-4 sm:p-5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                  Pending Documents
                </p>
                <p className="mt-1.5 text-2xl font-bold tabular-nums text-[#12345A]">
                  {data.stats.pending}/{data.stats.totalRequired}
                </p>
                <Link to="/checklist" className="mt-1 inline-block text-xs font-medium text-[#174A7E] hover:underline">
                  View Checklist →
                </Link>
              </div>

              <div className="p-4 sm:p-5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                  Expiry &amp; Alerts
                </p>
                <p className="mt-1.5 text-2xl font-bold tabular-nums text-[#12345A]">
                  {data.stats.expiringSoon + data.stats.expired}
                </p>
                <Link to="/notifications" className="mt-1 inline-block text-xs font-medium text-[#B7791F] hover:underline">
                  {data.stats.unreadNotificationsCount} unread reminders →
                </Link>
              </div>
            </div>
          </section>

          {/* Quick-Access Links */}
          <section className="rounded border border-[#E8EDF2] bg-white">
            <div className="border-b border-[#E8EDF2] bg-[#F5F7FA] px-4 py-2.5 sm:px-5">
              <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#12345A]">
                Quick Access
              </h2>
            </div>
            <div className="grid grid-cols-1 divide-y divide-[#E8EDF2] sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0">
              <Link
                to="/documents"
                className="flex items-center justify-between px-4 py-3.5 text-[13px] font-semibold text-[#12345A] hover:bg-[#F5F7FA] sm:px-5"
              >
                <span>Find a Government Document</span>
                <ArrowRight className="h-4 w-4 text-[#174A7E]" />
              </Link>
              <Link
                to="/whats-needed"
                className="flex items-center justify-between px-4 py-3.5 text-[13px] font-semibold text-[#12345A] hover:bg-[#F5F7FA] sm:px-5"
              >
                <span>Check Required Documents</span>
                <ArrowRight className="h-4 w-4 text-[#174A7E]" />
              </Link>
              <Link
                to="/drive"
                className="flex items-center justify-between px-4 py-3.5 text-[13px] font-semibold text-[#12345A] hover:bg-[#F5F7FA] sm:px-5"
              >
                <span>Open My Drive</span>
                <ArrowRight className="h-4 w-4 text-[#174A7E]" />
              </Link>
              <Link
                to="/guides"
                className="flex items-center justify-between px-4 py-3.5 text-[13px] font-semibold text-[#12345A] hover:bg-[#F5F7FA] sm:px-5"
              >
                <span>View Application Procedures</span>
                <ArrowRight className="h-4 w-4 text-[#174A7E]" />
              </Link>
            </div>
          </section>

          {/* Recently Uploaded Table */}
          <section className="rounded border border-[#E8EDF2] bg-white">
            <div className="flex items-center justify-between border-b border-[#E8EDF2] px-4 py-3 sm:px-5">
              <h2 className="text-sm font-semibold text-[#12345A]">Recently Uploaded Documents</h2>
              <Link to="/drive?upload=1">
                <Button variant="outline" size="sm">
                  Upload Document
                </Button>
              </Link>
            </div>

            {data.recentDocuments.length === 0 ? (
              <div className="px-5 py-8 text-center text-xs text-[#64748B]">
                No documents uploaded yet. Open{' '}
                <Link to="/drive?upload=1" className="font-semibold text-[#174A7E] hover:underline">
                  My Drive
                </Link>{' '}
                to upload your personal copies.
              </div>
            ) : (
              <>
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#E8EDF2] bg-[#F5F7FA] text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                      <tr>
                        <th className="px-5 py-2.5">Document Name</th>
                        <th className="px-4 py-2.5">Category</th>
                        <th className="px-4 py-2.5">Format &amp; Size</th>
                        <th className="px-4 py-2.5">Uploaded</th>
                        <th className="px-4 py-2.5">Status</th>
                        <th className="px-5 py-2.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8EDF2]">
                      {data.recentDocuments.map((doc) => {
                        const status = getVaultStatusMeta(doc.verificationStatus);
                        return (
                          <tr key={doc._id} className="hover:bg-[#F5F7FA]">
                            <td className="px-5 py-3 font-medium text-[#12345A]">{doc.title}</td>
                            <td className="px-4 py-3 text-[#64748B]">{doc.category}</td>
                            <td className="px-4 py-3 tabular-nums text-[#64748B]">
                              {doc.fileExtension} · {formatBytes(doc.fileSize)}
                            </td>
                            <td className="px-4 py-3 tabular-nums text-[#64748B]">
                              {formatDate(doc.uploadedAt)}
                            </td>
                            <td className="px-4 py-3">
                              <Badge className={status.className}>{status.label}</Badge>
                            </td>
                            <td className="px-5 py-3 text-right">
                              <Link
                                to={`/vault/${doc._id}`}
                                className="font-semibold text-[#174A7E] hover:underline"
                              >
                                View
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="divide-y divide-[#E8EDF2] md:hidden">
                  {data.recentDocuments.map((doc) => {
                    const status = getVaultStatusMeta(doc.verificationStatus);
                    return (
                      <Link
                        key={doc._id}
                        to={`/vault/${doc._id}`}
                        className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#F5F7FA]"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#12345A]">{doc.title}</p>
                          <p className="mt-0.5 text-[11px] text-[#64748B]">
                            {doc.fileExtension} · {formatBytes(doc.fileSize)} · {formatDate(doc.uploadedAt)}
                          </p>
                        </div>
                        <Badge className={status.className}>{status.label}</Badge>
                      </Link>
                    );
                  })}
                </div>
              </>
            )}
          </section>

          {/* Expiring / Recommended Summary Table */}
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded border border-[#E8EDF2] bg-white">
              <div className="flex items-center justify-between border-b border-[#E8EDF2] px-4 py-3 sm:px-5">
                <h2 className="text-sm font-semibold text-[#12345A]">Upcoming Expiry Reminders</h2>
                <Link to="/notifications" className="text-xs font-medium text-[#174A7E] hover:underline">
                  All Alerts
                </Link>
              </div>
              {data.expiringDocuments.length === 0 && data.upcomingReminders.length === 0 ? (
                <p className="px-5 py-6 text-xs text-[#64748B]">
                  No documents expiring within your reminder window.
                </p>
              ) : (
                <ul className="divide-y divide-[#E8EDF2]">
                  {data.expiringDocuments.map((doc) => (
                    <li key={doc._id} className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#12345A]">{doc.title}</p>
                        <p className="text-[11px] text-[#B7791F]">
                          Expiry: {formatDate(doc.expiryDate)}
                        </p>
                      </div>
                      <Link to={`/vault/${doc._id}`} className="text-xs font-semibold text-[#174A7E] hover:underline">
                        Open
                      </Link>
                    </li>
                  ))}
                  {data.upcomingReminders.map((rem) => (
                    <li key={rem._id} className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#12345A]">{rem.title}</p>
                        <p className="truncate text-[11px] text-[#64748B]">{rem.message}</p>
                      </div>
                      <span className="shrink-0 text-[11px] text-[#64748B]">
                        {formatDate(rem.scheduledAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded border border-[#E8EDF2] bg-white">
              <div className="flex items-center justify-between border-b border-[#E8EDF2] px-4 py-3 sm:px-5">
                <h2 className="text-sm font-semibold text-[#12345A]">Recommended for Your Profile</h2>
                <Link to="/profile" className="text-xs font-medium text-[#174A7E] hover:underline">
                  Update Profile
                </Link>
              </div>
              {data.recommendations.length === 0 ? (
                <p className="px-5 py-6 text-xs text-[#64748B]">
                  Update your age or life events in Citizen Profile for tailored document suggestions.
                </p>
              ) : (
                <ul className="divide-y divide-[#E8EDF2]">
                  {data.recommendations.map((rec) => (
                    <li key={rec._id} className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#12345A]">
                          {rec.documentId?.name}
                        </p>
                        <p className="truncate text-[11px] text-[#64748B]">{rec.reason}</p>
                      </div>
                      <Link
                        to={`/guides/${rec.documentId?.slug}`}
                        className="shrink-0 text-xs font-semibold text-[#174A7E] hover:underline"
                      >
                        Procedure →
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}
    </AppShell>
  );
}
