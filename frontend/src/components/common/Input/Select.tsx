import React from 'react';
import { ChevronDown } from 'lucide-react';
import { useTheme } from '../../../theme';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Select: React.FC<SelectProps> = ({
  label,
  error,
  hint,
  children,
  className = '',
  disabled,
  style,
  id,
  ...props
}) => {
  const { colors } = useTheme();
  const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <div className="flex items-center justify-between">
          <label
            htmlFor={selectId}
            className="text-xs font-bold tracking-wider uppercase"
            style={{ color: colors.textSecondary }}
          >
            {label}
          </label>
          {hint && (
            <span className="text-[11px]" style={{ color: colors.textMuted }}>
              {hint}
            </span>
          )}
        </div>
      )}

      <div className="relative flex items-center w-full">
        <select
          id={selectId}
          disabled={disabled}
          className={`w-full appearance-none rounded-xl px-3.5 py-2.5 pr-10 text-sm outline-none transition-all duration-200 border cursor-pointer ${
            disabled ? 'opacity-50 cursor-not-allowed' : ''
          } ${className}`}
          style={{
            backgroundColor: colors.inputBg,
            borderColor: error ? colors.danger : colors.inputBorder,
            color: colors.text,
            ...style,
          }}
          {...props}
        >
          {children}
        </select>
        <div
          className="absolute right-3 pointer-events-none flex items-center justify-center"
          style={{ color: colors.textMuted }}
        >
          <ChevronDown size={16} />
        </div>
      </div>

      {error && (
        <span className="text-xs font-medium" style={{ color: colors.danger }}>
          {error}
        </span>
      )}
    </div>
  );
};
