import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, type Job } from '../../../api';

export type StatusFilter = 'all' | 'active' | 'completed' | 'failed';

export function isActiveStatus(status: string): boolean {
  return status !== 'COMPLETED' && status !== 'FAILED';
}

export function getJobKindLabel(job: Job): { label: string; icon: 'video' | 'image' | 'other' } {
  const raw =
    typeof job.job_type === 'string' && job.job_type
      ? job.job_type
      : typeof job.result?.kind === 'string'
        ? job.result.kind
        : '';
  const lower = raw.toLowerCase();
  if (lower.includes('video')) return { label: 'Video', icon: 'video' };
  if (lower.includes('image')) return { label: 'Image', icon: 'image' };
  return { label: 'Task', icon: 'other' };
}

export function formatJobTimestamp(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function useJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [jobToDelete, setJobToDelete] = useState<Job | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setFailed(false);
    api
      .jobs()
      .then((response) => {
        const sorted = [...response.data].sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
        );
        setJobs(sorted);
      })
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
    const timer = window.setInterval(load, 5000);
    return () => window.clearInterval(timer);
  }, [load]);

  const counts = useMemo(
    () => ({
      all: jobs.length,
      active: jobs.filter((j) => isActiveStatus(j.status)).length,
      completed: jobs.filter((j) => j.status === 'COMPLETED').length,
      failed: jobs.filter((j) => j.status === 'FAILED').length,
    }),
    [jobs],
  );

  const visible = useMemo(() => {
    if (filter === 'active') return jobs.filter((j) => isActiveStatus(j.status));
    if (filter === 'completed') return jobs.filter((j) => j.status === 'COMPLETED');
    if (filter === 'failed') return jobs.filter((j) => j.status === 'FAILED');
    return jobs;
  }, [jobs, filter]);

  const handleCopy = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleConfirmDelete = async () => {
    if (!jobToDelete) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await api.deleteJob(jobToDelete.job_id);
      setJobs((prev) => prev.filter((item) => item.job_id !== jobToDelete.job_id));
      setJobToDelete(null);
    } catch {
      setDeleteError('Failed to delete job. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  return {
    jobs,
    visible,
    counts,
    loading,
    failed,
    filter,
    setFilter,
    copiedId,
    jobToDelete,
    setJobToDelete,
    deleting,
    deleteError,
    setDeleteError,
    load,
    handleCopy,
    handleConfirmDelete,
  };
}
