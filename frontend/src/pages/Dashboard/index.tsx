import React from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowUpRight, Image as ImageIcon, MessageSquare, Video } from 'lucide-react';
import { useTheme } from '../../theme';
import { Badge } from '../../components/common/Badge';
import { useDashboard } from './hooks/useDashboard';
import { RecentJobsCard } from './components/RecentJobsCard';

const QUICK_LAUNCH = [
  {
    to: '/chat',
    title: 'AI Chat',
    desc: 'Fast, private conversation with your local models.',
    icon: MessageSquare,
  },
  {
    to: '/images',
    title: 'Image Studio',
    desc: 'Generate and edit high-fidelity images.',
    icon: ImageIcon,
  },
  {
    to: '/videos',
    title: 'Video Studio',
    desc: 'Create cinematic video clips from prompts or images.',
    icon: Video,
  },
];

export default function Dashboard() {
  const { colors } = useTheme();
  const d = useDashboard();

  const stats = [
    {
      label: 'System',
      value: d.health ? (d.isHealthy ? 'Online' : 'Degraded') : '—',
      color: d.health ? (d.isHealthy ? colors.success : colors.danger) : colors.textMuted,
    },
    { label: 'Models', value: String(d.modelsCount), color: colors.text },
    { label: 'Active Jobs', value: String(d.activeJobsCount), color: d.activeJobsCount > 0 ? colors.warning : colors.text },
    { label: 'Completed', value: String(d.completedJobsCount), color: colors.text },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end">
        <Badge variant={d.health ? (d.isHealthy ? 'success' : 'danger') : 'neutral'} size="sm" dot>
          {d.health ? (d.isHealthy ? 'All systems operational' : 'Service degraded') : 'Checking status'}
        </Badge>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl px-4 py-3.5"
            style={{ backgroundColor: colors.surface, border: `1px solid ${colors.borderLight}` }}
          >
            <span className="block text-[11px] font-medium" style={{ color: colors.textMuted }}>
              {stat.label}
            </span>
            <span className="block text-xl font-bold tabular-nums mt-1" style={{ color: stat.color }}>
              {stat.value}
            </span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
        {QUICK_LAUNCH.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className="group rounded-2xl p-5 transition-transform duration-150 hover:-translate-y-0.5 flex flex-col justify-between gap-4"
              style={{ backgroundColor: colors.surface, border: `1px solid ${colors.borderLight}` }}
            >
              <div className="flex items-center justify-between">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: colors.primarySoft, color: colors.text }}
                >
                  <Icon size={18} />
                </div>
                <ArrowUpRight
                  size={16}
                  className="opacity-40 group-hover:opacity-100 transition-opacity"
                  style={{ color: colors.textSecondary }}
                />
              </div>
              <div>
                <h3 className="text-sm font-semibold tracking-tight" style={{ color: colors.text }}>
                  {item.title}
                </h3>
                <p className="text-xs mt-1 leading-relaxed" style={{ color: colors.textSecondary }}>
                  {item.desc}
                </p>
              </div>
            </NavLink>
          );
        })}
      </div>

      <RecentJobsCard jobs={d.recentJobs} />
    </div>
  );
}
