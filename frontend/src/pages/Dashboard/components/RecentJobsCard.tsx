import React from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowUpRight, Clock, Image as ImageIcon, ListChecks, Video } from 'lucide-react';
import type { Job } from '../../../api';
import { useTheme } from '../../../theme';
import { Badge } from '../../../components/common/Badge';
import { Button } from '../../../components/common/Button';
import { EmptyState } from '../../../components/common/EmptyState';
import { formatDashboardTimestamp, getJobKind } from '../hooks/useDashboard';

interface RecentJobsCardProps {
  jobs: Job[];
}

export const RecentJobsCard: React.FC<RecentJobsCardProps> = ({ jobs }) => {
  const { colors } = useTheme();

  return (
    <section
      className="rounded-2xl overflow-hidden"
      style={{ backgroundColor: colors.surface, border: `1px solid ${colors.borderLight}` }}
    >
      <div
        className="flex items-center justify-between px-5 py-3.5 border-b"
        style={{ borderColor: colors.borderLight }}
      >
        <h3 className="text-sm font-semibold tracking-tight" style={{ color: colors.text }}>
          Recent Jobs
        </h3>
        <NavLink to="/jobs">
          <Button variant="ghost" size="xs" rightIcon={<ArrowUpRight size={12} />}>
            View all
          </Button>
        </NavLink>
      </div>

      {jobs.length === 0 ? (
        <div className="py-10">
          <EmptyState
            icon={<ListChecks size={30} />}
            title="No recent jobs"
            description="Start a generation in Image or Video Studio to see activity here."
          />
        </div>
      ) : (
        <div className="divide-y" style={{ borderColor: colors.borderLight }}>
          {jobs.map((job) => {
            const meta = getJobKind(job);
            const active = job.status !== 'COMPLETED' && job.status !== 'FAILED';
            return (
              <div
                key={job.job_id}
                className="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-white/[0.02]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: colors.primarySoft, color: colors.textSecondary }}
                  >
                    {meta.kind === 'video' ? (
                      <Video size={14} />
                    ) : meta.kind === 'image' ? (
                      <ImageIcon size={14} />
                    ) : (
                      <ListChecks size={14} />
                    )}
                  </span>
                  <div className="min-w-0">
                    <span className="block text-xs font-semibold truncate" style={{ color: colors.text }}>
                      {meta.label}{' '}
                      <span className="font-mono font-normal" style={{ color: colors.textMuted }}>
                        {job.job_id.slice(0, 12)}…
                      </span>
                    </span>
                    <span
                      className="flex items-center gap-1 text-[11px] mt-0.5 tabular-nums"
                      style={{ color: colors.textMuted }}
                    >
                      <Clock size={10} />
                      {formatDashboardTimestamp(job.created_at)}
                    </span>
                  </div>
                </div>
                <Badge
                  variant={
                    job.status === 'COMPLETED'
                      ? 'success'
                      : job.status === 'FAILED'
                        ? 'danger'
                        : 'warning'
                  }
                  size="sm"
                  dot
                  pulse={active}
                >
                  {job.status}
                </Badge>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
