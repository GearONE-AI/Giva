import React from 'react';
import { Loader2 } from 'lucide-react';
import { useTheme } from '../../../theme';

export interface SpinnerProps {
  size?: number | string;
  className?: string;
  color?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({
  size = 20,
  className = '',
  color,
}) => {
  const { colors } = useTheme();

  return (
    <Loader2
      size={size}
      className={`animate-spin ${className}`}
      style={{ color: color || colors.accent }}
    />
  );
};

export interface TypingIndicatorProps {
  className?: string;
  label?: string;
}

export const TypingIndicator: React.FC<TypingIndicatorProps> = ({
  className = '',
  label = 'Thinking…',
}) => {
  const { colors, mode } = useTheme();
  const isDark = mode === 'dark';

  return (
    <div
      className={`inline-flex items-center gap-2.5 px-3.5 py-2 rounded-2xl ${className}`}
      style={{
        backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(15, 23, 42, 0.04)',
        border: `1px solid ${colors.borderLight}`,
      }}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <div className="inline-flex items-center gap-1">
        <span
          className="w-1.5 h-1.5 rounded-full animate-bounce"
          style={{
            backgroundColor: colors.accent,
            animationDelay: '0ms',
            animationDuration: '1000ms',
          }}
        />
        <span
          className="w-1.5 h-1.5 rounded-full animate-bounce"
          style={{
            backgroundColor: colors.accent,
            animationDelay: '180ms',
            animationDuration: '1000ms',
          }}
        />
        <span
          className="w-1.5 h-1.5 rounded-full animate-bounce"
          style={{
            backgroundColor: colors.accent,
            animationDelay: '360ms',
            animationDuration: '1000ms',
          }}
        />
      </div>
      {label && (
        <span
          className="text-xs font-medium tracking-wide animate-pulse"
          style={{ color: colors.textSecondary }}
        >
          {label}
        </span>
      )}
    </div>
  );
};

export interface SkeletonProps {
  className?: string;
  style?: React.CSSProperties;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '', style }) => {
  const { mode } = useTheme();
  const isDark = mode === 'dark';

  return (
    <div
      className={`animate-pulse rounded-lg ${className}`}
      style={{
        backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.08)',
        ...style,
      }}
    />
  );
};
