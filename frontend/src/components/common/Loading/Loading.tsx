import React from 'react';
import { useTheme } from '../../../theme';
import { BrandMark } from '../Brand';

export interface SpinnerProps {
  size?: number | string;
  className?: string;
  color?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({
  size = 20,
  className = '',
}) => {
  const numericSize = typeof size === 'number' ? size : parseInt(size, 10) || 20;

  return (
    <span
      role="status"
      aria-label="Loading"
      className={`inline-flex items-center justify-center animate-pulse ${className}`}
      style={{ animationDuration: '1.4s' }}
    >
      <BrandMark size={numericSize} />
    </span>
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
