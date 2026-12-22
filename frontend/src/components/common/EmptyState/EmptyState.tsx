import React from 'react';
import { useTheme } from '../../../theme';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  className = '',
}) => {
  const { colors, mode } = useTheme();
  const isDark = mode === 'dark';

  return (
    <div
      className={`flex flex-col items-center justify-center text-center p-8 sm:p-12 rounded-2xl ${className}`}
    >
      {icon && (
        <div
          className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center mb-4 transition-transform hover:scale-105"
          style={{
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(15, 23, 42, 0.04)',
            color: colors.textSecondary,
            border: `1px solid ${colors.border}`,
          }}
        >
          {icon}
        </div>
      )}
      <h3
        className="text-base sm:text-lg font-bold tracking-tight mb-1.5"
        style={{ color: colors.text }}
      >
        {title}
      </h3>
      {description && (
        <p
          className="text-xs sm:text-sm max-w-sm mb-5 leading-relaxed"
          style={{ color: colors.textSecondary }}
        >
          {description}
        </p>
      )}
      {action && <div>{action}</div>}
    </div>
  );
};
