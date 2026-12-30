import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Check, Clock, Copy, Download, Play } from 'lucide-react';
import { api, apiUrl, type Job } from '../../api';
import { MediaImage, MediaVideo } from '../common/MediaVideo';
import { useTheme } from '../../theme';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { SegmentedControl } from '../common/Tabs';
import { Spinner } from '../common/Loading';
import { BrandMark } from '../common/Brand';
import { QueueStatusPill } from './QueueStatusPill';

/* -------------------------------------------------------------------------- */
/* Data helpers                                                                */
/* -------------------------------------------------------------------------- */

export type MediaKind = 'image' | 'video';

export interface MediaItem {
  id: string;
  url: string;
  createdAt: string;
  kind: MediaKind;
}

const IMAGE_EXT = /\.(png|jpe?g|webp|gif|avif)(\?|#|$)/i;
const VIDEO_EXT = /\.(mp4|webm|mov|m4v|mkv)(\?|#|$)/i;
const HISTORY_LIMIT = 24;

/** Only same-origin paths and http(s) URLs may be rendered into src/href. */
export function safeMediaUrl(output: string): string | null {
  const resolved = apiUrl(output);
  if (resolved.startsWith('/') && !resolved.startsWith('//')) return resolved;
  try {
    const parsed = new URL(resolved);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export function isHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function formatTimestamp(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

/** Output of a completed job, regardless of how the gateway labels it. */
export function jobToMedia(job: Job | null, kind: MediaKind): MediaItem | null {
  if (!job || job.status !== 'COMPLETED') return null;
  const output = job.result?.output;
  if (typeof output !== 'string') return null;
  const url = safeMediaUrl(output);
  return url ? { id: job.job_id, url, createdAt: job.created_at, kind } : null;
}

/** Strict variant for historical jobs: only keep outputs that look like the requested kind. */
function historyToMedia(job: Job, kind: MediaKind): MediaItem | null {
  const item = jobToMedia(job, kind);
  if (!item) return null;
  const output = String(job.result?.output);
  const label = typeof job.result?.kind === 'string' ? job.result.kind.toLowerCase() : '';
  const isVideo = label.includes('video') || VIDEO_EXT.test(output);
  const isImage = label.includes('image') || IMAGE_EXT.test(output);
  const detected: MediaKind | null = isVideo ? 'video' : isImage ? 'image' : null;
  return detected === kind ? item : null;
}

/* -------------------------------------------------------------------------- */
/* Hooks                                                                       */
/* -------------------------------------------------------------------------- */

const POLL_INTERVAL_MS = 2000;
const MAX_POLLS = 900;
const MAX_POLL_FAILURES = 3;

/** Creates a job and polls it to completion. Stale runs are ignored, and polling stops on unmount.
 *  When `resumeKind` is provided, active jobs of that kind are automatically resumed after tab switches or reloads. */
export function useGenerationJob(resumeKind?: MediaKind) {
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const runRef = useRef(0);

  const storageKey = resumeKind ? `giva_active_job_${resumeKind}` : null;

  const saveActiveId = useCallback(
    (id: string | null) => {
      if (!storageKey) return;
      try {
        if (id) window.localStorage.setItem(storageKey, id);
        else window.localStorage.removeItem(storageKey);
      } catch {
        // Ignore storage errors (private browsing / quota).
      }
    },
    [storageKey],
  );

  const pollJob = useCallback(
    async (jobId: string, run: number, onComplete?: (job: Job) => void) => {
      const active = () => run === runRef.current;
      let finished = false;
      let failures = 0;

      for (let attempt = 0; attempt < MAX_POLLS && !finished; attempt += 1) {
        await new Promise((resolve) => window.setTimeout(resolve, POLL_INTERVAL_MS));
        if (!active()) return;
        try {
          const status = await api.getJob(jobId);
          if (!active()) return;
          failures = 0;
          setJob(status);
          if (status.status === 'COMPLETED') {
            finished = true;
            saveActiveId(null);
            onComplete?.(status);
          } else if (status.status === 'FAILED') {
            finished = true;
            saveActiveId(null);
          }
        } catch {
          failures += 1;
          if (failures >= MAX_POLL_FAILURES) throw new Error('polling failed');
        }
      }
      if (!finished && active()) {
        setError('This is taking longer than expected. Check the Job Queue for progress.');
      }
    },
    [saveActiveId],
  );

  useEffect(() => {
    return () => {
      runRef.current += 1;
    };
  }, []);

  // Resume an in-flight job when returning to this studio tab or reloading the page.
  useEffect(() => {
    if (!resumeKind) return;
    let cancelled = false;

    const resume = async () => {
      let targetJob: Job | null = null;
      try {
        const storedId = storageKey ? window.localStorage.getItem(storageKey) : null;
        if (storedId) {
          const candidate = await api.getJob(storedId);
          if (candidate.status !== 'COMPLETED' && candidate.status !== 'FAILED') {
            targetJob = candidate;
          } else {
            saveActiveId(null);
          }
        }
      } catch {
        saveActiveId(null);
      }

      if (!targetJob) {
        try {
          const response = await api.jobs();
          const activeJobs = response.data
            .filter((item) => {
              if (item.status === 'COMPLETED' || item.status === 'FAILED') return false;
              const type = (item.job_type ?? '').toLowerCase();
              return type.includes(resumeKind);
            })
            .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
          targetJob = activeJobs[0] ?? null;
        } catch {
          return;
        }
      }

      if (cancelled || !targetJob) return;
      const run = ++runRef.current;
      setJob(targetJob);
      setLoading(true);
      setError('');
      saveActiveId(targetJob.job_id);
      try {
        await pollJob(targetJob.job_id, run);
      } catch {
        if (run === runRef.current) {
          setError('The request could not be completed. Check the gateway connection and try again.');
        }
      } finally {
        if (run === runRef.current) setLoading(false);
      }
    };

    resume();
    return () => {
      cancelled = true;
    };
  }, [resumeKind, storageKey, saveActiveId, pollJob]);

  const start = useCallback(
    async (create: () => Promise<Job>, onComplete?: (job: Job) => void) => {
      const run = ++runRef.current;
      const active = () => run === runRef.current;
      setLoading(true);
      setError('');
      setJob(null);

      try {
        const created = await create();
        if (!active()) return;
        if (!created?.job_id) throw new Error('missing job');
        saveActiveId(created.job_id);
        setJob(created);
        await pollJob(created.job_id, run, onComplete);
      } catch {
        if (active()) setError('The request could not be completed. Check the gateway connection and try again.');
      } finally {
        if (active()) setLoading(false);
      }
    },
    [pollJob, saveActiveId],
  );

  return { job, loading, error, start };
}

/** Recent completed outputs of one kind, newest first. Newly finished jobs can be pushed in with `add`. */
export function useRecentMedia(kind: MediaKind) {
  const [items, setItems] = useState<MediaItem[]>([]);

  useEffect(() => {
    let alive = true;
    api
      .jobs()
      .then((response) => {
        if (!alive) return;
        const next = response.data
          .map((job) => historyToMedia(job, kind))
          .filter((item): item is MediaItem => item !== null)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, HISTORY_LIMIT);
        setItems(next);
      })
      .catch(() => {
        // History is a convenience; the studio still works without it.
      });
    return () => {
      alive = false;
    };
  }, [kind]);

  const add = useCallback(
    (job: Job) => {
      const item = jobToMedia(job, kind);
      if (!item) return;
      setItems((prev) => [item, ...prev.filter((i) => i.id !== item.id)].slice(0, HISTORY_LIMIT));
    },
    [kind],
  );

  return { items, add };
}

/* -------------------------------------------------------------------------- */
/* Layout                                                                      */
/* -------------------------------------------------------------------------- */

export const StudioLayout: React.FC<{
  /** When set, the page shows a centered hero instead of the stage. */
  hero?: React.ReactNode;
  heroBelow?: React.ReactNode;
  stage: React.ReactNode;
  composer: React.ReactNode;
  rail?: React.ReactNode;
}> = ({ hero, heroBelow, stage, composer, rail }) => {
  if (hero) {
    return (
      <div className="w-full flex flex-col gap-4 pt-2 sm:pt-3 pb-4">
        {hero}
        <div className="relative z-20 w-full max-w-4xl mx-auto">{composer}</div>
        <div className="relative z-20 w-full max-w-4xl mx-auto">{heroBelow}</div>
      </div>
    );
  }

  return (
    <div
      className={`grid gap-4 lg:h-[calc(100vh-170px)] lg:min-h-[620px] max-w-6xl mx-auto ${
        rail ? 'grid-cols-1 lg:grid-cols-[minmax(0,1fr)_180px]' : 'grid-cols-1'
      }`}
    >
      <div className="flex flex-col gap-4 min-h-0 min-w-0">
        <div className="flex flex-1 min-h-[380px] lg:min-h-0">{stage}</div>
        {composer}
      </div>
      {rail}
    </div>
  );
};

/** Centered heading for the empty state. Uses theme colors because it sits on the page background. */
export const StudioHero: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  carousel?: {
    label: string;
    mediaUrl?: string;
    kind?: 'image' | 'video';
    text?: string;
  }[];
  onCarouselSelect?: (index: number) => void;
}> = ({ icon, title, description, carousel, onCarouselSelect }) => {
  const { colors, mode } = useTheme();
  const isDark = mode === 'dark';
  const [activeIndex, setActiveIndex] = useState(0);
  const mediaItems = carousel?.filter((item) => Boolean(item.mediaUrl)) ?? [];

  useEffect(() => {
    if (mediaItems.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % mediaItems.length);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [mediaItems.length]);

  return (
    <div
      className="relative z-10 w-full h-[164px] sm:h-[220px] overflow-hidden rounded-[16px] sm:rounded-[20px] flex items-center justify-center px-4 sm:px-6 py-5 sm:py-7"
      style={{
        border: `1px solid ${colors.borderLight}`,
        backgroundColor: isDark ? '#181a1e' : '#ffffff',
      }}
    >
      {mediaItems.map((item, index) => (
        <div
          key={`${item.label}-${index}`}
          aria-hidden={index !== activeIndex}
          className="studio-media-layer transition-opacity duration-700"
          style={{
            position: 'fixed',
            zIndex: 0,
            top: '64px',
            right: 0,
            bottom: 0,
            opacity: index === activeIndex ? 1 : 0,
          }}
        >
          {item.kind === 'video' ? (
            <MediaVideo
              src={item.mediaUrl}
              muted
              loop
              autoPlay
              playsInline
              preload="metadata"
              className="w-full h-full object-cover"
            />
          ) : (
            <MediaImage src={item.mediaUrl} alt="" loading="lazy" className="w-full h-full object-cover" />
          )}
        </div>
      ))}

      {mediaItems.length > 0 && (
        <div
          aria-hidden="true"
          className="studio-media-layer"
          style={{
            position: 'fixed',
            zIndex: 1,
            top: '64px',
            right: 0,
            bottom: 0,
            background: isDark
              ? 'linear-gradient(90deg, rgba(5,7,10,0.34), rgba(5,7,10,0.18) 55%, rgba(5,7,10,0.34)), linear-gradient(180deg, rgba(5,7,10,0.08), rgba(5,7,10,0.42))'
              : 'linear-gradient(90deg, rgba(247,248,250,0.36), rgba(247,248,250,0.14) 55%, rgba(247,248,250,0.36)), linear-gradient(180deg, rgba(247,248,250,0.10), rgba(247,248,250,0.42))',
          }}
        />
      )}

      <div
        className="relative z-10 flex flex-col items-center text-center max-w-xl rounded-2xl"
        style={!isDark && mediaItems.length > 0 ? {
          padding: '18px 24px',
          backgroundColor: 'rgba(255, 255, 255, 0.88)',
          border: '1px solid rgba(15, 23, 42, 0.10)',
          boxShadow: '0 12px 32px rgba(15, 23, 42, 0.10)',
          backdropFilter: 'blur(14px)',
        } : undefined}
      >
        <h2
          className="text-xl sm:text-3xl font-extrabold tracking-tight mb-2"
          style={{ color: colors.text, fontFamily: "'Manrope', 'Inter', system-ui, sans-serif" }}
        >
          {title}
        </h2>
        <p
          className="text-sm sm:text-base max-w-lg leading-relaxed"
          style={{
            color: isDark ? '#d9dee7' : colors.textSecondary,
            fontWeight: 650,
            textShadow: isDark
              ? '0 1px 3px rgba(0,0,0,0.95), 0 0 14px rgba(0,0,0,0.75)'
              : '0 1px 3px rgba(255,255,255,0.95), 0 0 10px rgba(255,255,255,0.75)',
          }}
        >
          {description}
        </p>
      </div>
    </div>
  );
};

export const IdeaCards: React.FC<{
  ideas: { label: string; text: string }[];
  onPick: (text: string) => void;
}> = ({ ideas, onPick }) => {
  const { colors, mode } = useTheme();
  const isDark = mode === 'dark';
  return (
    <div className="space-y-3">
      <span className="block text-[11px] font-bold uppercase tracking-wider" style={{ color: colors.textMuted }}>
        Start from an idea
      </span>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {ideas.map((idea) => (
          <button
            key={idea.label}
            type="button"
            onClick={() => onPick(idea.text)}
            className="text-left p-3 rounded-xl cursor-pointer transition-all duration-200 hover:-translate-y-0.5"
            style={{
              backgroundColor: isDark ? '#181a1e' : '#ffffff',
              border: `1px solid ${colors.borderLight}`,
              boxShadow: isDark ? '0 8px 24px rgba(0,0,0,0.28)' : '0 6px 18px rgba(15,23,42,0.07)',
            }}
          >
            <span className="block text-sm font-bold mb-1" style={{ color: colors.text }}>
              {idea.label}
            </span>
            <span className="block text-xs leading-relaxed line-clamp-2" style={{ color: colors.textSecondary }}>
              {idea.text}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Stage: the large dark viewer. Fixed palette so media always sits on black.  */
/* -------------------------------------------------------------------------- */

const STAGE_TEXT = '#e8edf8';
const STAGE_MUTED = '#8f9db8';
const OVERLAY_BG = 'rgba(8, 11, 20, 0.62)';

const statusTone = (status: string) =>
  status === 'COMPLETED' ? '#34d399' : status === 'FAILED' ? '#fb7185' : '#f5a524';

const titleCase = (value: string) => value.charAt(0) + value.slice(1).toLowerCase();

const overlayPill: React.CSSProperties = {
  backgroundColor: OVERLAY_BG,
  color: STAGE_TEXT,
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
};

export const Stage: React.FC<{
  status?: string | null;
  meta?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}> = ({ status, meta, actions, children }) => {
  const { mode } = useTheme();
  const isDark = mode === 'dark';

  return (
    <section
      className="relative flex-1 min-w-0 overflow-hidden rounded-[28px]"
      style={{
        background:
          'radial-gradient(ellipse 70% 55% at 50% 0%, rgba(110,130,255,0.18) 0%, transparent 70%), #05070d',
        boxShadow: isDark
          ? '0 18px 50px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.06)'
          : '0 16px 40px rgba(15,23,42,0.18)',
      }}
    >
      <div className="absolute top-4 left-4 right-4 z-10 flex items-start justify-between gap-3 pointer-events-none">
        <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
          {status && (
            <span
              className="inline-flex items-center gap-2 h-8 px-3 rounded-full text-xs font-semibold"
              style={overlayPill}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${statusTone(status) === '#f5a524' ? 'animate-pulse' : ''}`}
                style={{ backgroundColor: statusTone(status) }}
              />
              {titleCase(status)}
            </span>
          )}
          {meta && (
            <span
              className="hidden sm:inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-medium"
              style={{ ...overlayPill, color: STAGE_MUTED }}
            >
              <Clock size={12} />
              {meta}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 pointer-events-auto">{actions}</div>
      </div>

      <div className="absolute inset-0 flex items-center justify-center px-4 pt-16 pb-4">{children}</div>
    </section>
  );
};

export const StageCopyId: React.FC<{ jobId: string }> = ({ jobId }) => {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(jobId);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      type="button"
      onClick={copy}
      title="Copy job ID"
      aria-label="Copy job ID"
      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-mono font-semibold cursor-pointer transition-colors hover:brightness-125"
      style={overlayPill}
    >
      {copied ? <Check size={12} style={{ color: '#34d399' }} /> : <Copy size={12} />}
      <span className="hidden sm:inline">{jobId.slice(0, 8)}</span>
    </button>
  );
};

export const StageDownload: React.FC<{ href: string }> = ({ href }) => (
  <a
    href={href}
    download
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full text-xs font-bold transition-transform hover:scale-[1.03]"
    style={{ backgroundColor: '#eef2ff', color: '#0b1020' }}
  >
    <Download size={13} />
    Download
  </a>
);

function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  if (mins === 0) return `${rem}s`;
  return `${mins}m ${String(rem).padStart(2, '0')}s`;
}

export const StageLoading: React.FC<{
  title: string;
  description: string;
  ratio: string;
  job?: Job | null;
}> = ({ title, ratio, job }) => {
  const [elapsed, setElapsed] = useState(0);
  const mountStartRef = useRef<number>(Date.now());
  const maxProgressRef = useRef<number>(0);

  useEffect(() => {
    mountStartRef.current = Date.now();
    maxProgressRef.current = 0;
  }, [job?.job_id]);

  useEffect(() => {
    const startMs = job?.started_at ? new Date(job.started_at).getTime() : mountStartRef.current;
    const tick = () => {
      setElapsed(Math.max(0, (Date.now() - startMs) / 1000));
    };
    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [job?.job_id, job?.started_at]);

  const elapsedSec = Math.floor(elapsed);
  const clock = `${String(Math.floor(elapsedSec / 60)).padStart(2, '0')}:${String(elapsedSec % 60).padStart(2, '0')}`;

  const estimated =
    typeof job?.estimated_seconds === 'number' && job.estimated_seconds > 0
      ? job.estimated_seconds
      : 35;

  // Smooth curve: linear up to ~75% of estimated time, then eases smoothly toward 92%.
  const timeRatio = elapsed / estimated;
  const smoothEstimate =
    timeRatio <= 0.75
      ? timeRatio * 88
      : 66 + (1 - Math.exp(-(timeRatio - 0.75) * 2.2)) * 26;

  const backendProgress =
    typeof job?.progress === 'number' && job.progress > 0 ? job.progress : 0;

  const rawProgress = job?.status === 'COMPLETED'
    ? 100
    : Math.max(backendProgress, smoothEstimate);

  // Never move backwards.
  const clamped = Math.min(job?.status === 'COMPLETED' ? 100 : 94, Math.max(2, rawProgress));
  if (clamped > maxProgressRef.current) {
    maxProgressRef.current = clamped;
  }
  const progress = Math.round(maxProgressRef.current);

  const remaining = Math.max(0, Math.round(estimated - elapsed));
  const etaLabel =
    job?.status === 'COMPLETED'
      ? 'Done'
      : remaining <= 2
        ? 'Finalizing...'
        : `~${formatDuration(remaining)} left`;

  const stageLabel = job?.stage || title;

  const lowerStage = stageLabel.toLowerCase();
  const activeStep =
    job?.status === 'COMPLETED'
      ? 4
      : lowerStage.includes('finaliz') || lowerStage.includes('saving') || progress >= 92
        ? 3
        : lowerStage.includes('render') || lowerStage.includes('submitting') || progress >= 12
          ? 2
          : lowerStage.includes('upload') || progress >= 6
            ? 1
            : 0;

  const steps = ['Prepare', 'Upload', 'Render', 'Save'];

  return (
    <div
      className="relative flex items-center justify-center text-center"
      style={{
        aspectRatio: ratio,
        height: '100%',
        maxWidth: '100%',
      }}
      role="status"
      aria-live="polite"
    >
      <div className="relative z-10 flex w-full max-w-[380px] flex-col items-center gap-6 px-6 py-8">
        {/* Progress ring with centered brand mark */}
        <div className="relative flex h-28 w-28 items-center justify-center">
          <svg className="h-28 w-28 -rotate-90 overflow-visible" viewBox="0 0 80 80" aria-hidden="true">
            <circle
              cx="40"
              cy="40"
              r="35"
              fill="none"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="2.5"
            />
            <circle
              cx="40"
              cy="40"
              r="35"
              fill="none"
              stroke="#eef2ff"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 35}
              strokeDashoffset={2 * Math.PI * 35 * (1 - progress / 100)}
              style={{ transition: 'stroke-dashoffset 300ms ease-out' }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <BrandMark size={48} animated />
          </div>
        </div>

        {/* Stage title + large percentage */}
        <div className="space-y-1.5">
          <div
            className="text-3xl font-semibold tracking-tight tabular-nums"
            style={{ color: '#f8fafc', fontFamily: "'Manrope', 'Inter', system-ui, sans-serif" }}
          >
            {progress}%
          </div>
          <div className="text-sm font-medium tracking-wide" style={{ color: 'rgba(226, 232, 240, 0.82)' }}>
            {stageLabel}
          </div>
          <div className="pt-1 flex justify-center">
            <QueueStatusPill jobId={job?.job_id} />
          </div>
        </div>

        {/* Clean 4-step pipeline indicator */}
        <div className="flex w-full items-center gap-1.5" aria-label="Generation progress steps">
          {steps.map((label, idx) => {
            const done = idx < activeStep;
            const current = idx === activeStep;
            return (
              <div key={label} className="flex flex-1 flex-col items-center gap-1.5">
                <div
                  className={`h-1 w-full rounded-full transition-colors duration-300 ${
                    current ? 'animate-pulse' : ''
                  }`}
                  style={{
                    backgroundColor: done
                      ? '#eef2ff'
                      : current
                        ? 'rgba(238, 242, 255, 0.55)'
                        : 'rgba(255, 255, 255, 0.1)',
                  }}
                />
                <span
                  className="text-[10px] font-medium tracking-wide"
                  style={{
                    color: done || current ? '#e2e8f0' : '#64748b',
                  }}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Calm metadata row */}
        <div
          className="flex items-center gap-3 text-[11px] font-medium tabular-nums"
          style={{ color: '#94a3b8' }}
        >
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
          >
            <Clock size={11} />
            {clock}
          </span>
          <span
            className="inline-flex items-center rounded-full px-2.5 py-1"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
          >
            {etaLabel}
          </span>
        </div>
      </div>
    </div>
  );
};

export const StageError: React.FC<{ title: string; message: string }> = ({ title, message }) => (
  <div
    className="max-w-sm flex flex-col items-center text-center gap-3 p-8 rounded-3xl"
    style={{ backgroundColor: 'rgba(251,113,133,0.12)', color: '#fda4af' }}
    role="alert"
  >
    <AlertCircle size={32} />
    <span className="font-bold text-sm">{title}</span>
    <p className="text-xs opacity-90">{message}</p>
  </div>
);

/* -------------------------------------------------------------------------- */
/* Composer: prompt dock with inline options                                   */
/* -------------------------------------------------------------------------- */

export const Composer: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onPasteImage?: (file: File) => void;
  placeholder: string;
  loading: boolean;
  disabled?: boolean;
  submitLabel: string;
  submitIcon: React.ReactNode;
  chips: React.ReactNode;
  extras?: React.ReactNode;
}> = ({
  label,
  value,
  onChange,
  onSubmit,
  onPasteImage,
  placeholder,
  loading,
  disabled,
  submitLabel,
  submitIcon,
  chips,
  extras,
}) => {
  const { colors, mode } = useTheme();
  const isDark = mode === 'dark';

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    if (!onPasteImage) return;
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      if (item.kind === 'file' && item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          onPasteImage(file);
          return;
        }
      }
    }
  };

  return (
    <div
      className="rounded-2xl p-3 sm:p-4 focus-within:ring-2 transition-shadow"
      style={{
        ['--tw-ring-color' as string]: `${colors.accent}66`,
        backgroundColor: isDark ? '#181a1e' : '#ffffff',
        border: `1px solid ${colors.borderLight}`,
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        boxShadow: isDark
          ? '0 14px 40px rgba(0,0,0,0.40), inset 0 1px 0 rgba(255,255,255,0.06)'
          : '0 10px 30px rgba(15,23,42,0.08)',
      }}
    >
      <textarea
        aria-label={label}
        rows={2}
        maxLength={2000}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onPaste={handlePaste}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
            e.preventDefault();
            onSubmit();
          }
        }}
        placeholder={placeholder}
        className="w-full bg-transparent resize-none outline-none text-sm leading-relaxed px-1 py-1 placeholder:text-slate-400 min-h-[56px] max-h-48 overflow-y-auto"
        style={{ color: colors.text }}
      />

      {extras && <div className="mt-1.5 grid gap-2">{extras}</div>}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">{chips}</div>
        <div className="flex items-center gap-3 ml-auto">
          <span className="hidden md:inline text-[11px] font-medium" style={{ color: colors.textMuted }}>
            ⌘ Enter
          </span>
          <Button
            variant="primary"
            size="md"
            onClick={onSubmit}
            disabled={disabled || loading}
            isLoading={loading}
            leftIcon={submitIcon}
          >
            {submitLabel}
          </Button>
        </div>
      </div>
    </div>
  );
};

export function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const { colors } = useTheme();
  return (
    <div className="inline-flex items-center gap-2" role="radiogroup" aria-label={label}>
      <span
        className="hidden sm:inline text-[10px] font-bold uppercase tracking-wider"
        style={{ color: colors.textMuted }}
      >
        {label}
      </span>
      <SegmentedControl
        options={options}
        value={value}
        onChange={onChange}
        size="sm"
        fullWidth={false}
      />
    </div>
  );
}

export const StaticChip: React.FC<{ icon?: React.ReactNode; children: React.ReactNode }> = ({ icon, children }) => {
  const { colors } = useTheme();
  return (
    <span
      className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-xs font-semibold"
      style={{ backgroundColor: colors.secondarySoft, color: colors.textSecondary }}
    >
      {icon}
      {children}
    </span>
  );
};

export const ToggleChip: React.FC<{
  active: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
  children: React.ReactNode;
}> = ({ active, onClick, icon, children }) => {
  const { colors } = useTheme();
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-xs font-semibold cursor-pointer transition-colors hover:brightness-125"
      style={{
        backgroundColor: active ? '#f5f7fa' : colors.secondarySoft,
        color: active ? '#0b0e14' : colors.textSecondary,
      }}
    >
      {icon}
      {children}
    </button>
  );
};

export const ExtraField: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: 'text' | 'url';
  error?: string;
  maxLength?: number;
}> = ({ label, value, onChange, placeholder, type = 'text', error, maxLength }) => {
  return (
    <Input
      label={label}
      type={type}
      value={value}
      maxLength={maxLength}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      error={error}
    />
  );
};

/* -------------------------------------------------------------------------- */
/* History rail                                                                */
/* -------------------------------------------------------------------------- */

export const HistoryRail: React.FC<{
  items: MediaItem[];
  selectedId?: string | null;
  onSelect: (item: MediaItem) => void;
}> = ({ items, selectedId, onSelect }) => {
  const { colors } = useTheme();

  return (
    <aside
      aria-label="Recent generations"
      className="flex lg:flex-col gap-2 p-2 rounded-[24px] min-h-0 overflow-x-auto lg:overflow-x-hidden lg:overflow-y-auto no-scrollbar"
      style={{ backgroundColor: colors.panel }}
    >
      {items.slice(0, 3).map((item) => {
        const active = item.id === selectedId;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item)}
            aria-label={`Open ${item.kind} from ${formatTimestamp(item.createdAt)}`}
            aria-current={active}
            className={`relative shrink-0 w-20 h-20 lg:w-full lg:h-auto lg:aspect-square rounded-2xl overflow-hidden cursor-pointer transition-all duration-200 ${
              active ? 'scale-100 opacity-100' : 'opacity-60 hover:opacity-100 hover:scale-[1.03]'
            }`}
            style={{
              backgroundColor: '#05070d',
              boxShadow: active ? `0 8px 22px ${colors.accent}66` : undefined,
            }}
          >
            {item.kind === 'image' ? (
              <MediaImage src={item.url} alt="" loading="lazy" className="w-full h-full object-cover" />
            ) : (
              <>
                <MediaVideo
                  src={item.url}
                  muted
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover pointer-events-none"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-black/25 text-white">
                  <Play size={16} fill="currentColor" />
                </span>
              </>
            )}
          </button>
        );
      })}
    </aside>
  );
};

export const RecentStrip: React.FC<{
  items: MediaItem[];
  onSelect: (item: MediaItem) => void;
}> = ({ items, onSelect }) => {
  const { colors } = useTheme();
  if (items.length === 0) return null;
  return (
    <div className="space-y-3">
      <span className="block text-[11px] font-bold uppercase tracking-wider" style={{ color: colors.textMuted }}>
        Recent
      </span>
      <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
        {items.slice(0, 6).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item)}
            aria-label={`Open ${item.kind} from ${formatTimestamp(item.createdAt)}`}
            className="relative aspect-square rounded-2xl overflow-hidden cursor-pointer transition-transform duration-200 hover:-translate-y-0.5"
            style={{ backgroundColor: '#05070d' }}
          >
            {item.kind === 'image' ? (
              <MediaImage src={item.url} alt="" loading="lazy" className="w-full h-full object-cover" />
            ) : (
              <>
                <MediaVideo src={item.url} muted playsInline preload="metadata" className="w-full h-full object-cover pointer-events-none" />
                <span className="absolute inset-0 flex items-center justify-center bg-black/25 text-white">
                  <Play size={16} fill="currentColor" />
                </span>
              </>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};
