import React from 'react';
import { useTheme } from '../../../theme';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  variant?: 'default' | 'ghost' | 'glass' | 'primary' | 'accent';
  hasBadge?: boolean;
  isActive?: boolean;
  badgeCount?: number;
}

export const IconButton: React.FC<IconButtonProps> = ({
  children,
  size = 'md',
  variant = 'default',
  hasBadge = false,
  isActive = false,
  badgeCount,
  className = '',
  disabled,
  style,
  ...props
}) => {
  const { mode, colors } = useTheme();
  const isDark = mode === 'dark';

  const sizeClasses: Record<string, string> = {
    xs: 'w-7 h-7 rounded-md text-xs',
    sm: 'w-8 h-8 rounded-lg text-sm',
    md: 'w-10 h-10 rounded-xl text-base',
    lg: 'w-12 h-12 rounded-2xl text-lg',
  };

  const getStyle = (): React.CSSProperties => {
    if (variant === 'primary') {
      return {
        backgroundColor: colors.primaryAction,
        color: colors.primaryActionForeground,
      };
    }
    if (variant === 'accent') {
      return {
        backgroundColor: colors.accent,
        color: colors.accentForeground,
      };
    }
    if (variant === 'ghost') {
      return {
        backgroundColor: isActive ? (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)') : 'transparent',
        color: isActive ? colors.text : colors.textSecondary,
      };
    }
    // Default / glass
    return {
      backgroundColor: isActive
        ? (isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)')
        : (isDark ? 'rgba(255,255,255,0.04)' : '#ffffff'),
      color: isActive ? colors.text : colors.textSecondary,
      border: `1px solid ${isActive ? colors.borderHover : colors.border}`,
      boxShadow: !isDark ? '0 1px 3px rgba(0,0,0,0.04)' : undefined,
    };
  };

  return (
    <button
      disabled={disabled}
      className={`relative inline-flex items-center justify-center cursor-pointer transition-all duration-150 active:scale-95 disabled:opacity-40 disabled:pointer-events-none select-none ${sizeClasses[size]} ${className}`}
      style={{ ...getStyle(), ...style }}
      {...props}
    >
      {children}
      {hasBadge && (
        <span
          className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
          style={{
            backgroundColor: colors.danger,
            boxShadow: `0 0 0 2px ${colors.bg}`,
          }}
        />
      )}
      {typeof badgeCount === 'number' && badgeCount > 0 && (
        <span
          className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold flex items-center justify-center"
          style={{
            backgroundColor: colors.accent,
            color: colors.accentForeground,
            boxShadow: `0 0 0 2px ${colors.bg}`,
          }}
        >
          {badgeCount > 99 ? '99+' : badgeCount}
        </span>
      )}
    </button>
  );
};
