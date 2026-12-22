import React from 'react';
import { useTheme } from '../../../theme';

export type MetricTone = 'cyan' | 'emerald' | 'amber' | 'rose' | 'slate' | 'violet';

export interface MetricCardProps {
  label: string;
  value: string | number;
  detail?: string;
  icon: React.ReactNode;
  tone?: MetricTone;
  trend?: {
    value: string;
    isUp?: boolean;
    label?: string;
  };
  onClick?: () => void;
  className?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  detail,
  icon,
  tone = 'cyan',
  trend,
  onClick,
  className = '',
}) => {
  const { colors, mode } = useTheme();
  const isDark = mode === 'dark';

  // GearONE palette: graphite/silver neutrals, semantic success / warning / danger only.
  const toneConfig: Record<MetricTone, { iconBg: string; iconColor: string }> = {
    cyan: { iconBg: colors.primarySoft, iconColor: colors.text },
    slate: { iconBg: colors.secondarySoft, iconColor: colors.textSecondary },
    violet: { iconBg: colors.primarySoft, iconColor: colors.text },
    emerald: { iconBg: colors.successSoft, iconColor: colors.success },
    amber: { iconBg: colors.warningSoft, iconColor: colors.warning },
    rose: { iconBg: colors.dangerSoft, iconColor: colors.danger },
  };

  const activeTone = toneConfig[tone];

  return (
    <div
      onClick={onClick}
      className={`group relative transition-all duration-200
        py-4 border-b md:border md:rounded-[18px] md:p-5 md:backdrop-blur-xl
        md:[background-color:var(--card-bg)] md:[border-color:var(--card-border)] md:[box-shadow:var(--card-shadow)]
        ${onClick ? 'cursor-pointer hover:bg-white/5 md:hover:-translate-y-0.5' : ''} ${className}`}
      style={{
        borderColor: colors.borderLight,
        ['--card-bg' as string]: colors.panel,
        ['--card-border' as string]: colors.panelBorder,
        ['--card-shadow' as string]: isDark
          ? '0 6px 18px rgba(0,0,0,0.24), inset 0 1px 0 rgba(255,255,255,0.035)'
          : '0 2px 10px rgba(15,23,42,0.05)',
      }}
    >
      <div className="flex items-start justify-between gap-3 relative z-10">
        <div className="flex flex-col min-w-0">
          <span
            className="text-[11px] font-bold uppercase tracking-wider mb-1"
            style={{ color: colors.textMuted }}
          >
            {label}
          </span>
          <div
            className="text-2xl sm:text-3xl font-extrabold tracking-tight truncate my-0.5"
            style={{
              color: colors.text,
              fontFamily: "'Manrope', 'Inter', system-ui, sans-serif",
            }}
          >
            {value}
          </div>
          {detail && (
            <span
              className="text-xs font-medium truncate mt-0.5"
              style={{ color: colors.textSecondary }}
            >
              {detail}
            </span>
          )}
        </div>

        <div
          className="w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center shrink-0"
          style={{
            backgroundColor: activeTone.iconBg,
            color: activeTone.iconColor,
          }}
        >
          {icon}
        </div>
      </div>

      {trend && (
        <div
          className="mt-3 pt-2.5 md:border-t flex items-center gap-1.5 text-xs font-medium"
          style={{ borderColor: colors.borderLight }}
        >
          <span
            className="font-bold"
            style={{ color: trend.isUp ? colors.success : colors.danger }}
          >
            {trend.isUp ? '↑' : '↓'} {trend.value}
          </span>
          {trend.label && (
            <span style={{ color: colors.textMuted }}>{trend.label}</span>
          )}
        </div>
      )}
    </div>
  );
};
