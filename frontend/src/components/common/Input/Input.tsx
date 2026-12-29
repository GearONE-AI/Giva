import React from 'react';
import { useTheme } from '../../../theme';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
  hint?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  leftIcon,
  rightElement,
  hint,
  className = '',
  disabled,
  style,
  id,
  ...props
}) => {
  const { colors, mode } = useTheme();
  const isDark = mode === 'dark';
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <div className="flex items-center justify-between">
          <label
            htmlFor={inputId}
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

      <div
        className={`relative flex items-center w-full rounded-xl overflow-hidden transition-all duration-200 border ${
          disabled ? 'opacity-50 cursor-not-allowed' : ''
        }`}
        style={{
          backgroundColor: colors.inputBg,
          borderColor: error ? colors.danger : colors.inputBorder,
          boxShadow: isDark ? undefined : '0 1px 2px rgba(15,23,42,0.04)',
        }}
      >
        {leftIcon && (
          <div
            className="pl-3.5 pr-1 flex items-center justify-center shrink-0"
            style={{ color: colors.textMuted }}
          >
            {leftIcon}
          </div>
        )}

        <input
          id={inputId}
          disabled={disabled}
          className={`w-full bg-transparent px-3.5 py-2.5 text-sm outline-none placeholder:text-slate-500 transition-colors ${
            leftIcon ? 'pl-2' : ''
          } ${rightElement ? 'pr-2' : ''} ${className}`}
          style={{
            color: colors.text,
            ...style,
          }}
          {...props}
        />

        {rightElement && (
          <div className="pr-3 flex items-center justify-center shrink-0">{rightElement}</div>
        )}
      </div>

      {error && (
        <span className="text-xs font-medium" style={{ color: colors.danger }}>
          {error}
        </span>
      )}
    </div>
  );
};
