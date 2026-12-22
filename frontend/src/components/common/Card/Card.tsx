import React from 'react';
import { useTheme } from '../../../theme';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'glass' | 'interactive';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  headerTitle?: React.ReactNode;
  headerEyebrow?: string;
  headerAction?: React.ReactNode;
  headerIcon?: React.ReactNode;
  footer?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  padding = 'md',
  headerTitle,
  headerEyebrow,
  headerAction,
  headerIcon,
  footer,
  className = '',
  style,
  ...props
}) => {
  const { colors, mode } = useTheme();
  const isDark = mode === 'dark';

  const paddingClasses = {
    none: 'p-0',
    sm: 'py-3 sm:py-4',
    md: 'py-4 sm:py-5',
    lg: 'py-5 sm:py-6',
  };

  // Elevated panels are the standard container for dashboard sections.
  const getCardStyle = (): React.CSSProperties => {
    if (variant === 'elevated' || variant === 'default') {
      return {
        backgroundColor: isDark ? '#181a1e' : '#ffffff',
        border: `1px solid ${colors.panelBorder}`,
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        boxShadow: isDark
          ? '0 10px 30px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.08)'
          : '0 8px 24px rgba(15,23,42,0.08)',
      };
    }
    return { backgroundColor: 'transparent' };
  };

  const hasHeader = headerTitle || headerEyebrow || headerAction || headerIcon;

  return (
    <div
      className={`rounded-[18px] transition-all duration-200 ${
        variant === 'interactive'
          ? 'hover:bg-white/5 cursor-pointer'
          : ''
      } ${className}`}
      style={{ ...getCardStyle(), ...style }}
      {...props}
    >
      {hasHeader && (
        <div
          className="flex items-center justify-between px-4 sm:px-5 py-3.5 sm:py-4 border-b transition-colors"
          style={{ borderColor: colors.borderLight }}
        >
          <div className="flex items-center gap-3 min-w-0">
            {headerIcon && (
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: colors.secondarySoft,
                  color: colors.textSecondary,
                }}
              >
                {headerIcon}
              </div>
            )}
            <div className="flex flex-col min-w-0">
              {headerEyebrow && (
                <span
                  className="text-[10px] font-bold uppercase tracking-wider mb-0.5"
                  style={{ color: colors.textMuted }}
                >
                  {headerEyebrow}
                </span>
              )}
              {headerTitle && (
                <div
                  className="text-sm font-semibold truncate tracking-tight"
                  style={{ color: colors.text }}
                >
                  {headerTitle}
                </div>
              )}
            </div>
          </div>
          {headerAction && <div className="shrink-0">{headerAction}</div>}
        </div>
      )}

      <div className={`${paddingClasses[padding]} ${variant === 'elevated' ? 'px-4 sm:px-5' : ''}`}>{children}</div>

      {footer && (
        <div
          className="py-3 border-t text-xs"
          style={{ borderColor: colors.borderLight, color: colors.textSecondary }}
        >
          {footer}
        </div>
      )}
    </div>
  );
};
