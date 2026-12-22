import React, { useEffect, useState } from 'react';
import { ListChecks, Clock, Copy, Check, FileCheck, AlertTriangle } from 'lucide-react';
import { api, type Job } from '../api';
import { useTheme } from '../theme';
import { DataTable, ColumnDef } from '../components/tables';
import { Badge } from '../components/common/Badge';
import { IconButton } from '../components/common/Button';

export default function JobsPage() {
  const { colors, mode } = useTheme();
  const isDark = mode === 'dark';
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    api.jobs()
      .then((response) => setJobs(response.data))
      .catch(() => undefined)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    const timer = window.setInterval(load, 5000);
    return () => window.clearInterval(timer);
  }, []);

  const handleCopy = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const columns: ColumnDef<Job>[] = [
    {
      key: 'job_id',
      header: 'Job Identifier',
      render: (job) => (
        <div className="flex items-center gap-2">
          <code className="font-mono text-xs font-bold" style={{ color: colors.text }}>
            {job.job_id}
          </code>
          <IconButton
            size="xs"
            variant="ghost"
            onClick={() => handleCopy(job.job_id)}
            title="Copy Job ID"
            aria-label="Copy Job ID"
          >
            {copiedId === job.job_id ? <Check size={12} style={{ color: colors.success }} /> : <Copy size={12} />}
          </IconButton>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Execution Status',
      render: (job) => (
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
          pulse={job.status !== 'COMPLETED' && job.status !== 'FAILED'}
        >
          {job.status}
        </Badge>
      ),
    },
    {
      key: 'created_at',
      header: 'Submitted At',
      render: (job) => (
        <div className="flex items-center gap-1.5 text-xs" style={{ color: colors.textSecondary }}>
          <Clock size={13} style={{ color: colors.textMuted }} />
          <span>{new Date(job.created_at).toLocaleString()}</span>
        </div>
      ),
    },
    {
      key: 'result',
      header: 'Result Output',
      render: (job) => (
        <div className="flex items-center gap-1.5 text-xs font-medium">
          {job.result ? (
            <span className="flex items-center gap-1" style={{ color: colors.success }}>
              <FileCheck size={14} /> Available
            </span>
          ) : job.error ? (
            <span className="flex items-center gap-1 truncate max-w-[200px]" style={{ color: colors.danger }} title={job.error}>
              <AlertTriangle size={14} /> Error
            </span>
          ) : (
            <span style={{ color: colors.textMuted }}>Processing...</span>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <DataTable
        title="Job Queue"
        eyebrow="Task Execution"
        icon={<ListChecks size={18} />}
        columns={columns}
        data={jobs}
        keyExtractor={(j) => j.job_id}
        onRefresh={load}
        isLoading={loading}
        searchPlaceholder="Search jobs by ID or status..."
        searchFilter={(j, query) =>
          j.job_id.toLowerCase().includes(query) ||
          j.status.toLowerCase().includes(query)
        }
        emptyTitle="No Generation Tasks"
        emptyDescription="Queue image or video creations from the studios to monitor async progress."
      />
    </div>
  );
}
