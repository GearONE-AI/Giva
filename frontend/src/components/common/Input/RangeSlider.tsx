import React from 'react';
import { useTheme } from '../../../theme';

export interface RangeSliderProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
  valueDisplay?: string | number;
}

export const RangeSlider: React.FC<RangeSliderProps> = ({
  label,
  value,
  min = 0,
  max = 1,
  step = 0.1,
  hint,
  valueDisplay,
  className = '',
  id,
  ...props
}) => {
  const { colors, mode } = useTheme();
  const isDark = mode === 'dark';
  const sliderId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className="flex flex-col gap-2 w-full">
      <div className="flex items-center justify-between">
        {label && (
          <label
            htmlFor={sliderId}
            className="text-xs font-bold tracking-wider uppercase"
            style={{ color: colors.textSecondary }}
          >
            {label}
          </label>
        )}
        <span
          className="text-xs font-mono font-bold px-2 py-0.5 rounded-md"
          style={{
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.06)',
            color: colors.text,
          }}
        >
          {valueDisplay !== undefined ? valueDisplay : value}
        </span>
      </div>

      <div className="relative flex items-center w-full py-1">
        <input
          id={sliderId}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          className={`w-full h-1.5 rounded-lg appearance-none cursor-pointer  ${className}`}
          style={{
            background: `linear-gradient(to right, ${colors.accent} 0%, ${colors.accent} ${percentage}%, ${
              isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.1)'
            } ${percentage}%, ${
              isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.1)'
            } 100%)`,
          }}
          {...props}
        />
      </div>

      {hint && (
        <span className="text-[11px]" style={{ color: colors.textMuted }}>
          {hint}
        </span>
      )}
    </div>
  );
};
