import React, { useEffect, useState } from 'react';
import { Clock, Layers } from 'lucide-react';
import { api, type QueueStatus } from '../../api';

const QUEUE_POLL_MS = 5000;

export function QueueStatusPill({
  jobId,
  className = '',
}: {
  jobId?: string | null;
  className?: string;
}) {
  const [status, setStatus] = useState<QueueStatus | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const token =
        localStorage.getItem('giva_access_token') || sessionStorage.getItem('giva_access_token');
      if (!token) {
        if (!cancelled) setStatus(null);
        return;
      }
      try {
        const data = await api.getQueueStatus(jobId ?? undefined);
        if (!cancelled) setStatus(data);
      } catch {
        // Silently ignore queue polling errors when offline/unauthenticated.
      }
    };

    void load();
    const id = window.setInterval(load, QUEUE_POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [jobId]);

  if (!status) return null;

  const isQueued = status.job_status === 'queued' && status.position !== null && status.position > 0;
  const isRunning = status.job_status === 'running' || status.position === 0;
  const busy = status.active_count > 0 || status.total_queued > 0;

  if (!isQueued && !isRunning && !busy) return null;

  let label = '';
  if (isQueued) {
    const eta =
      status.estimated_wait_seconds && status.estimated_wait_seconds > 0
        ? ` · est. ~${status.estimated_wait_seconds}s`
        : '';
    label = `Queued (#${status.position} in line)${eta}`;
  } else if (isRunning) {
    label = 'Running your build';
  } else {
    const parts: string[] = [];
    if (status.active_count > 0) parts.push(`${status.active_count} build running`);
    if (status.total_queued > 0) parts.push(`${status.total_queued} in queue`);
    label = parts.join(' · ');
  }

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-neutral-200 backdrop-blur-sm ${className}`}
      role="status"
      aria-live="polite"
    >
      {isQueued ? <Clock size={12} className="text-amber-400" /> : <Layers size={12} className="text-cyan-400" />}
      <span>{label}</span>
    </div>
  );
}
