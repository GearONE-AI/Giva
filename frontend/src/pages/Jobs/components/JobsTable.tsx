import React from 'react';
import {
  AlertTriangle,
  Check,
  Clock,
  Copy,
  FileCheck,
  Image as ImageIcon,
  ListChecks,
  Trash2,
  Video as VideoIcon,
} from 'lucide-react';
import type { Job } from '../../../api';
import { useTheme } from '../../../theme';
import { Badge } from '../../../components/common/Badge';
import { IconButton } from '../../../components/common/Button';
import { formatJobTimestamp, getJobKindLabel, isActiveStatus } from '../hooks/useJobs';

interface JobsTableProps {
  jobs: Job[];
  copiedId: string | null;
  onCopy: (id: string) => void;
  onDelete: (job: Job) => void;
}

export const JobsTable: React.FC<JobsTableProps> = ({ jobs, copiedId, onCopy, onDelete }) => {
  const { colors } = useTheme();

  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{ backgroundColor: colors.surface, border: `1px solid ${colors.borderLight}` }}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr
              className="text-[11px] font-semibold uppercase tracking-wider border-b"
              style={{ color: colors.textMuted, borderColor: colors.borderLight }}
            >
              <th className="py-3 px-4">Job</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Details</th>
              <th className="py-3 px-4">Submitted</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => {
              const kind = getJobKindLabel(job);
              const active = isActiveStatus(job.status);
              const progress =
                typeof job.progress === 'number' ? Math.min(100, Math.max(0, job.progress)) : null;

              return (
                <tr
                  key={job.job_id}
                  className="border-b last:border-b-0 transition-colors hover:bg-white/[0.02]"
                  style={{ borderColor: colors.borderLight }}
                >
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <code className="font-mono text-xs font-semibold" style={{ color: colors.text }}>
                        {job.job_id.slice(0, 14)}…
                      </code>
                      <IconButton
                        size="xs"
                        variant="ghost"
                        onClick={() => onCopy(job.job_id)}
                        title="Copy Job ID"
                        aria-label="Copy Job ID"
                      >
                        {copiedId === job.job_id ? (
                          <Check size={12} style={{ color: colors.success }} />
                        ) : (
                          <Copy size={12} />
                        )}
                      </IconButton>
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <span
                      className="inline-flex items-center gap-1.5 text-xs font-medium"
                      style={{ color: colors.textSecondary }}
                    >
                      {kind.icon === 'video' ? (
                        <VideoIcon size={13} />
                      ) : kind.icon === 'image' ? (
                        <ImageIcon size={13} />
                      ) : (
                        <ListChecks size={13} />
                      )}
                      {kind.label}
                    </span>
                  </td>

                  <td className="py-3.5 px-4">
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
                  </td>

                  <td className="py-3.5 px-4 min-w-[180px]">
                    {active ? (
                      <div className="space-y-1.5 max-w-[200px]">
                        <div className="flex items-center justify-between text-[11px]" style={{ color: colors.textSecondary }}>
                          <span className="truncate">{job.stage || 'Processing…'}</span>
                          {progress !== null && <span className="tabular-nums font-medium">{progress}%</span>}
                        </div>
                        <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: colors.primarySoft }}>
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{ width: `${progress ?? 20}%`, backgroundColor: colors.warning }}
                          />
                        </div>
                      </div>
                    ) : job.status === 'COMPLETED' ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium" style={{ color: colors.success }}>
                        <FileCheck size={14} /> Output ready
                      </span>
                    ) : (
                      <span
                        className="inline-flex items-center gap-1.5 text-xs font-medium truncate max-w-[220px]"
                        style={{ color: colors.danger }}
                        title={job.error || 'Unknown error'}
                      >
                        <AlertTriangle size={14} className="shrink-0" />
                        <span className="truncate">{job.error || 'Failed'}</span>
                      </span>
                    )}
                  </td>

                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span
                      className="inline-flex items-center gap-1.5 text-xs tabular-nums"
                      style={{ color: colors.textSecondary }}
                    >
                      <Clock size={12} style={{ color: colors.textMuted }} />
                      {formatJobTimestamp(job.created_at)}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <IconButton
                      size="xs"
                      variant="ghost"
                      onClick={() => onDelete(job)}
                      title="Delete job"
                      aria-label="Delete job"
                    >
                      <Trash2 size={13} />
                    </IconButton>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
