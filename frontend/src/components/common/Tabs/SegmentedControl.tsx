import React from 'react';
import { useTheme } from '../../../theme';

export interface SegmentedOption<T extends string | number> {
  value: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
}

export interface SegmentedControlProps<T extends string | number> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  className?: string;
}

export function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  size = 'md',
  fullWidth = true,
  className = '',
}: SegmentedControlProps<T>) {
  const { colors, mode } = useTheme();
  const isDark = mode === 'dark';

  const sizeClasses = {
    sm: 'p-0.5 text-xs rounded-lg gap-0.5',
    md: 'p-1 text-xs sm:text-sm rounded-xl gap-1',
    lg: 'p-1.5 text-sm rounded-2xl gap-1.5',
  };

  const itemSizeClasses = {
    sm: 'py-1 px-2.5 rounded-md',
    md: 'py-1.5 px-3 rounded-lg',
    lg: 'py-2 px-4 rounded-xl',
  };

  return (
    <div
      className={`inline-flex items-center select-none border transition-colors ${
        fullWidth ? 'w-full' : ''
      } ${sizeClasses[size]} ${className}`}
      style={{
        backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(15, 23, 42, 0.05)',
        borderColor: colors.border,
      }}
    >
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={String(option.value)}
            type="button"
            onClick={() => onChange(option.value)}
            className={`flex-1 flex items-center justify-center gap-1.5 whitespace-nowrap font-semibold transition-all duration-200 cursor-pointer ${
              itemSizeClasses[size]
            } ${isActive ? 'shadow-sm font-bold scale-[1.01]' : 'opacity-70 hover:opacity-100'}`}
            style={{
              backgroundColor: isActive
                ? colors.primaryAction
                : 'transparent',
              color: isActive
                ? colors.primaryActionForeground
                : colors.textSecondary,
            }}
          >
            {option.icon}
            <span>{option.label}</span>
            {option.badge && <span className="ml-1">{option.badge}</span>}
          </button>
        );
      })}
    </div>
  );
}
