import { useEffect, useState } from 'react';
import { api, type Health, type Job, type Model } from '../../../api';

export function getJobKind(job: Job): { label: string; kind: 'video' | 'image' | 'other' } {
  const raw =
    typeof job.job_type === 'string' && job.job_type
      ? job.job_type
      : typeof job.result?.kind === 'string'
        ? job.result.kind
        : '';
  const lower = raw.toLowerCase();
  if (lower.includes('video')) return { label: 'Video', kind: 'video' };
  if (lower.includes('image')) return { label: 'Image', kind: 'image' };
  return { label: 'Task', kind: 'other' };
}

export function formatDashboardTimestamp(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function useDashboard() {
  const [health, setHealth] = useState<Health>();
  const [models, setModels] = useState<Model[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);

  useEffect(() => {
    const loadData = () => {
      Promise.all([api.health(), api.models(), api.jobs()])
        .then(([h, m, j]) => {
          setHealth(h);
          setModels(m.data);
          setJobs(
            [...j.data].sort(
              (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
            ),
          );
        })
        .catch(() => undefined);
    };
    loadData();
    const interval = setInterval(loadData, 10000);
    return () => clearInterval(interval);
  }, []);

  const isHealthy = health?.status === 'ok';
  const activeJobsCount = jobs.filter(
    (job) => job.status !== 'COMPLETED' && job.status !== 'FAILED',
  ).length;
  const completedJobsCount = jobs.filter((job) => job.status === 'COMPLETED').length;
  const recentJobs = jobs.slice(0, 5);

  return {
    health,
    isHealthy,
    modelsCount: models.length,
    activeJobsCount,
    completedJobsCount,
    recentJobs,
  };
}
