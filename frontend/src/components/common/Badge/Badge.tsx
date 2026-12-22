import React from 'react';
import { useTheme } from '../../../theme';

export type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'accent';
export type BadgeStyle = 'soft' | 'solid' | 'outline';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  badgeStyle?: BadgeStyle;
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
  pulse?: boolean;
  className?: string;
  icon?: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  badgeStyle = 'soft',
  size = 'md',
  dot = false,
  pulse = false,
  className = '',
  icon,
}) => {
  const { colors, mode } = useTheme();
  const isDark = mode === 'dark';

  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5 gap-1 rounded-md font-semibold',
    md: 'text-xs px-2.5 py-1 gap-1.5 rounded-lg font-semibold',
    lg: 'text-xs px-3 py-1.5 gap-2 rounded-xl font-bold',
  };

  const getColors = () => {
    const map = {
      success: {
        text: colors.success,
        bg: colors.successSoft,
        solidBg: colors.success,
        border: isDark ? 'rgba(52, 211, 153, 0.3)' : 'rgba(22, 163, 74, 0.25)',
      },
      warning: {
        text: colors.warning,
        bg: colors.warningSoft,
        solidBg: colors.warning,
        border: isDark ? 'rgba(251, 191, 36, 0.3)' : 'rgba(217, 119, 6, 0.25)',
      },
      danger: {
        text: colors.danger,
        bg: colors.dangerSoft,
        solidBg: colors.danger,
        border: isDark ? 'rgba(251, 113, 133, 0.3)' : 'rgba(225, 29, 72, 0.25)',
      },
      info: {
        text: colors.info,
        bg: colors.infoSoft,
        solidBg: colors.info,
        border: isDark ? 'rgba(122, 162, 255, 0.32)' : 'rgba(47, 85, 224, 0.25)',
      },
      accent: {
        text: colors.accent,
        bg: colors.accentSoft,
        solidBg: colors.accent,
        border: isDark ? 'rgba(143, 168, 255, 0.34)' : 'rgba(59, 91, 219, 0.28)',
      },
      neutral: {
        text: colors.textSecondary,
        bg: isDark ? 'rgba(150, 170, 255, 0.08)' : 'rgba(30, 50, 110, 0.06)',
        solidBg: colors.secondary,
        border: colors.border,
      },
    };
    return map[variant];
  };

  const vColors = getColors();

  const getStyle = (): React.CSSProperties => {
    if (badgeStyle === 'solid') {
      return {
        backgroundColor: vColors.solidBg,
        color: variant === 'accent' ? colors.accentForeground : '#ffffff',
      };
    }
    if (badgeStyle === 'outline') {
      return {
        backgroundColor: 'transparent',
        color: vColors.text,
        border: `1px solid ${vColors.border}`,
      };
    }
    // 'soft'
    return {
      backgroundColor: vColors.bg,
      color: vColors.text,
      border: `1px solid ${vColors.border}`,
    };
  };

  return (
    <span
      className={`inline-flex items-center justify-center tracking-wide uppercase transition-colors select-none ${sizeClasses[size]} ${className}`}
      style={getStyle()}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${pulse ? 'animate-pulse' : ''}`}
          style={{ backgroundColor: vColors.text }}
        />
      )}
      {icon}
      <span>{children}</span>
    </span>
  );
};
