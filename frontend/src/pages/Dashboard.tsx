import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Cpu,
  Layers,
  ListChecks,
  Zap,
  Activity,
  ArrowUpRight,
  MessageSquare,
  Image as ImageIcon,
  Video,
  Server,
} from 'lucide-react';
import { api, type Health, type Job, type Model } from '../api';
import { useTheme } from '../theme';
import { MetricCard, Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';

export default function Dashboard() {
  const { colors, mode } = useTheme();
  const isDark = mode === 'dark';

  const [health, setHealth] = useState<Health>();
  const [models, setModels] = useState<Model[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    setLoading(true);
    Promise.all([api.health(), api.models(), api.jobs()])
      .then(([h, m, j]) => {
        setHealth(h);
        setModels(m.data);
        setJobs(j.data);
      })
      .catch(() => undefined)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 10000);
    return () => clearInterval(interval);
  }, []);

  const activeJobsCount = jobs.filter((job) => job.status !== 'COMPLETED' && job.status !== 'FAILED').length;
  const completedJobsCount = jobs.filter((job) => job.status === 'COMPLETED').length;

  const metricCards = [
    {
      label: 'GPU Inference Engine',
      value: 'RTX 5070 Ti',
      detail: 'Local CUDA Hardware Acceleration',
      icon: <Cpu size={22} />,
      tone: 'slate' as const,
      trend: { value: 'Online', isUp: true, label: 'Dedicated PCIe' },
    },
    {
      label: 'Active AI Models',
      value: String(models.length),
      detail: `${models.filter((m) => m.engine === 'ollama').length} language, ${models.filter((m) => m.engine === 'comfyui').length} media`,
      icon: <Layers size={22} />,
      tone: 'emerald' as const,
      trend: { value: `${models.length} Loaded`, isUp: true },
    },
    {
      label: 'Job Execution Queue',
      value: String(activeJobsCount),
      detail: `${completedJobsCount} finished generations`,
      icon: <ListChecks size={22} />,
      tone: activeJobsCount > 0 ? ('amber' as const) : ('slate' as const),
      trend: { value: `${jobs.length} Total`, isUp: true },
    },
    {
      label: 'Pipeline Health',
      value: health?.status === 'ok' ? '100%' : 'Degraded',
      detail: 'Zero external network latency',
      icon: <Activity size={22} />,
      tone: health?.status === 'ok' ? ('emerald' as const) : ('rose' as const),
      trend: { value: 'Localhost', isUp: true },
    },
  ];

  const quickLaunch = [
    {
      to: '/chat',
      title: 'AI Chat Studio',
      desc: 'Real-time streaming LLM conversation',
      icon: MessageSquare,
      badge: 'Streaming',
      badgeTone: 'neutral' as const,
    },
    {
      to: '/images',
      title: 'Image Studio',
      desc: 'Photorealistic image synthesis',
      icon: ImageIcon,
      badge: 'Quality',
      badgeTone: 'success' as const,
    },
    {
      to: '/videos',
      title: 'Video Studio',
      desc: 'High-motion cinematic video rendering',
      icon: Video,
      badge: 'Cinematic',
      badgeTone: 'success' as const,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 md:gap-4">
        {metricCards.map((card) => (
          <MetricCard
            key={card.label}
            label={card.label}
            value={card.value}
            detail={card.detail}
            icon={card.icon}
            tone={card.tone}
            trend={card.trend}
          />
        ))}
      </div>

      {/* Quick Launch Studios */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {quickLaunch.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className="studio-launch-card group py-4 px-4 md:px-5 rounded-2xl transition-all duration-200 hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between premium-card"
            >
              <div className="flex items-start justify-between gap-3 mb-4">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: colors.primarySoft,
                    color: colors.text,
                  }}
                >
                  <Icon size={20} />
                </div>
                <Badge variant={item.badgeTone} size="sm">
                  {item.badge}
                </Badge>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold tracking-tight" style={{ color: colors.text }}>
                    {item.title}
                  </h3>
                  <ArrowUpRight
                    size={16}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ color: colors.textSecondary }}
                  />
                </div>
                <p className="text-xs mt-1" style={{ color: colors.textSecondary }}>
                  {item.desc}
                </p>
              </div>
            </NavLink>
          );
        })}
      </div>

      {/* Main Split Grid: Providers & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Inference Providers */}
        <Card
          headerTitle="Inference Providers"
          headerEyebrow="Infrastructure"
          headerIcon={<Server size={18} />}
          variant="default"
          padding="none"
        >
          <div className="divide-y" style={{ borderColor: colors.borderLight }}>
            {[
              {
                id: 'ollama',
                name: 'Language Engine',
                desc: 'LLM Chat, Completion & Embeddings',
                icon: 'O',
                isOnline: health?.services?.ollama === 'available',
              },
              {
                id: 'comfyui',
                name: 'Media Engine',
                desc: 'Image & video generation',
                icon: 'C',
                isOnline: health?.services?.comfyui === 'available',
              },
            ].map((provider) => (
              <div
                key={provider.id}
                className="flex items-center justify-between p-4 sm:p-5 transition-colors hover:bg-white/5"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className="w-10 h-10 rounded-full font-black text-sm flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: colors.avatarBg,
                      color: colors.text,
                      border: `1.5px solid ${colors.avatarBorder}`,
                    }}
                  >
                    {provider.icon}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs sm:text-sm font-bold tracking-tight" style={{ color: colors.text }}>
                      {provider.name}
                    </span>
                    <span className="text-[11px] truncate mt-0.5" style={{ color: colors.textSecondary }}>
                      {provider.desc}
                    </span>
                  </div>
                </div>

                <div className="shrink-0 pl-2">
                  <Badge
                    variant={provider.isOnline ? 'success' : 'danger'}
                    size="sm"
                    dot
                  >
                    {provider.isOnline ? 'Available' : 'Offline'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Generation Jobs */}
        <Card
          headerTitle="Recent Generation Jobs"
          headerEyebrow="Activity Log"
          headerIcon={<Zap size={18} />}
          headerAction={
            <NavLink to="/jobs">
              <Button variant="ghost" size="xs" rightIcon={<ArrowUpRight size={12} />}>
                View all
              </Button>
            </NavLink>
          }
          variant="default"
          padding="none"
        >
          {jobs.length > 0 ? (
            <div className="divide-y" style={{ borderColor: colors.borderLight }}>
              {jobs.slice(0, 5).map((job) => (
                <div
                  key={job.job_id}
                  className="flex items-center justify-between p-3.5 sm:p-4 transition-colors hover:bg-white/5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor:
                          job.status === 'COMPLETED'
                            ? colors.success
                            : job.status === 'FAILED'
                              ? colors.danger
                              : colors.warning,
                      }}
                    />
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-mono font-bold truncate max-w-[180px] sm:max-w-xs" style={{ color: colors.text }}>
                        {job.job_id}
                      </span>
                      <span className="text-[10px]" style={{ color: colors.textMuted }}>
                        {new Date(job.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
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
                  >
                    {job.status}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<ListChecks size={24} />}
              title="No Activity Yet"
              description="Start a chat conversation or generate an image/video to see execution logs."
            />
          )}
        </Card>
      </div>
    </div>
  );
}
