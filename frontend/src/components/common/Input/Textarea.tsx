import React from 'react';
import { useTheme } from '../../../theme';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea: React.FC<TextareaProps> = ({
  label,
  error,
  hint,
  className = '',
  disabled,
  style,
  id,
  rows = 3,
  ...props
}) => {
  const { colors } = useTheme();
  const textareaId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <div className="flex items-center justify-between">
          <label
            htmlFor={textareaId}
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

      <textarea
        id={textareaId}
        disabled={disabled}
        rows={rows}
        className={`w-full rounded-xl px-3.5 py-2.5 text-sm outline-none placeholder:text-slate-500 transition-all duration-200 border resize-y ${
          disabled ? 'opacity-50 cursor-not-allowed' : ''
        } ${className}`}
        style={{
          backgroundColor: colors.inputBg,
          borderColor: error ? colors.danger : colors.inputBorder,
          color: colors.text,
          ...style,
        }}
        {...props}
      />

      {error && (
        <span className="text-xs font-medium" style={{ color: colors.danger }}>
          {error}
        </span>
      )}
    </div>
  );
};
