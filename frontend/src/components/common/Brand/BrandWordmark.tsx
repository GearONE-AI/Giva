import React from 'react';
import { useTheme } from '../../../theme';

export interface BrandWordmarkProps {
  fontSize?: number | string;
  tone?: 'auto' | 'light' | 'dark';
  className?: string;
  gearColor?: string;
  oneColor?: string;
}

export const BrandWordmark: React.FC<BrandWordmarkProps> = ({
  fontSize = 20,
  tone = 'auto',
  className = '',
  gearColor,
  oneColor,
}) => {
  const { mode, colors } = useTheme();
  const isDark = tone === 'dark' || (tone === 'auto' && mode === 'dark');

  const resolvedGearColor = gearColor || colors.brand.gear;
  const resolvedOneColor = oneColor || colors.brand.one;

  return (
    <span
      className={`inline-flex items-baseline font-sans tracking-tight select-none ${className}`}
      style={{ fontSize }}
    >
      <span
        className="font-extrabold tracking-tight transition-colors duration-200"
        style={{
          color: resolvedGearColor,
          fontFamily: "'Manrope', 'Inter', system-ui, sans-serif",
          textShadow: isDark ? '0 1px 4px rgba(0,0,0,0.45)' : 'none',
        }}
      >
        Gear
      </span>
      <span
        className="font-extrabold transition-colors duration-200 ml-0.5 tracking-tight"
        style={{
          color: resolvedOneColor,
          fontFamily: "'Manrope', 'Inter', system-ui, sans-serif",
          textShadow: isDark ? '0 1px 4px rgba(0,0,0,0.35)' : 'none',
        }}
      >
        ONE
      </span>
    </span>
  );
};
