import React, { useMemo } from 'react';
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
import { DataTable, type ColumnDef } from '../../../components/tables';
import { formatJobTimestamp, getJobKindLabel, isActiveStatus } from '../hooks/useJobs';

interface JobsTableProps {
  jobs: Job[];
  copiedId: string | null;
  onCopy: (id: string) => void;
  onDelete: (job: Job) => void;
  onRefresh?: () => void;
  isLoading?: boolean;
  filterContent?: React.ReactNode;
  activeFilterCount?: number;
}

export const JobsTable: React.FC<JobsTableProps> = ({
  jobs,
  copiedId,
  onCopy,
  onDelete,
  onRefresh,
  isLoading = false,
  filterContent,
  activeFilterCount = 0,
}) => {
  const { colors } = useTheme();

  const columns = useMemo<ColumnDef<Job>[]>(
    () => [
      {
        key: 'job_id',
        header: 'Job',
        width: 280,
        minWidth: 200,
        hideable: false,
        sortable: true,
        render: (job) => (
          <div className="flex items-center gap-2">
            <code className="font-mono text-xs font-semibold truncate" style={{ color: colors.text }}>
              {job.job_id.slice(0, 22)}…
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
        ),
      },
      {
        key: 'job_type',
        header: 'Type',
        width: 130,
        minWidth: 90,
        sortable: true,
        render: (job) => {
          const kind = getJobKindLabel(job);
          return (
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
          );
        },
      },
      {
        key: 'status',
        header: 'Status',
        width: 140,
        minWidth: 100,
        sortable: true,
        render: (job) => {
          const active = isActiveStatus(job.status);
          return (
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
          );
        },
      },
      {
        key: 'details',
        header: 'Details',
        minWidth: 180,
        sortable: false,
        render: (job) => {
          const active = isActiveStatus(job.status);
          const progress =
            typeof job.progress === 'number' ? Math.min(100, Math.max(0, job.progress)) : null;

          if (active) {
            return (
              <div className="space-y-1.5 max-w-[220px]">
                <div
                  className="flex items-center justify-between text-[11px]"
                  style={{ color: colors.textSecondary }}
                >
                  <span className="truncate">{job.stage || 'Processing…'}</span>
                  {progress !== null && (
                    <span className="tabular-nums font-medium">{progress}%</span>
                  )}
                </div>
                <div
                  className="h-1.5 rounded-full overflow-hidden"
                  style={{ backgroundColor: colors.primarySoft }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${progress ?? 20}%`, backgroundColor: colors.warning }}
                  />
                </div>
              </div>
            );
          }

          if (job.status === 'COMPLETED') {
            return (
              <span
                className="inline-flex items-center gap-1.5 text-xs font-medium"
                style={{ color: colors.success }}
              >
                <FileCheck size={14} /> Output ready
              </span>
            );
          }

          return (
            <span
              className="inline-flex items-center gap-1.5 text-xs font-medium truncate max-w-[220px]"
              style={{ color: colors.danger }}
              title={job.error || 'Unknown error'}
            >
              <AlertTriangle size={14} className="shrink-0" />
              <span className="truncate">{job.error || 'Failed'}</span>
            </span>
          );
        },
      },
      {
        key: 'created_at',
        header: 'Submitted',
        width: 170,
        minWidth: 120,
        sortable: true,
        render: (job) => (
          <span
            className="inline-flex items-center gap-1.5 text-xs tabular-nums whitespace-nowrap"
            style={{ color: colors.textSecondary }}
          >
            <Clock size={12} style={{ color: colors.textMuted }} />
            {formatJobTimestamp(job.created_at)}
          </span>
        ),
      },
      {
        key: 'completed_at',
        header: 'Completed',
        width: 170,
        minWidth: 120,
        sortable: true,
        render: (job) =>
          job.completed_at ? (
            <span
              className="inline-flex items-center gap-1.5 text-xs tabular-nums whitespace-nowrap"
              style={{ color: colors.textSecondary }}
            >
              <Clock size={12} style={{ color: colors.success }} />
              {formatJobTimestamp(job.completed_at)}
            </span>
          ) : (
            <span className="text-xs" style={{ color: colors.textMuted }}>
              —
            </span>
          ),
      },
      {
        key: 'actions',
        header: 'Actions',
        width: 100,
        minWidth: 96,
        sticky: 'right',
        headerClassName: 'text-right',
        className: 'text-right',
        hideable: false,
        sortable: false,
        render: (job) => (
          <IconButton
            size="xs"
            variant="ghost"
            onClick={() => onDelete(job)}
            title="Delete job"
            aria-label="Delete job"
          >
            <Trash2 size={13} />
          </IconButton>
        ),
      },
    ],
    [colors, copiedId, onCopy, onDelete],
  );

  return (
    <DataTable<Job>
      columns={columns}
      data={jobs}
      keyExtractor={(job) => job.job_id}
      searchPlaceholder="Search by job ID, type, status, or error..."
      searchFilter={(job, query) =>
        job.job_id.toLowerCase().includes(query) ||
        (job.job_type ?? '').toLowerCase().includes(query) ||
        job.status.toLowerCase().includes(query) ||
        (job.error ?? '').toLowerCase().includes(query)
      }
      onRefresh={onRefresh}
      isLoading={isLoading}
      filterContent={filterContent}
      activeFilterCount={activeFilterCount}
      emptyTitle="No matching jobs"
      emptyDescription="Queue image or video creations from the studios to monitor async progress here."
    />
  );
};
