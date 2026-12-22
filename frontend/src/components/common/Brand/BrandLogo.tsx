import React from 'react';
import { BrandMark } from './BrandMark';
import { BrandWordmark } from './BrandWordmark';
import { useTheme } from '../../../theme';

export interface BrandLogoProps {
  markSize?: number;
  fontSize?: number;
  subtitle?: string;
  className?: string;
  tone?: 'auto' | 'light' | 'dark';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  markSize = 30,
  fontSize = 20,
  subtitle,
  className = '',
  tone = 'auto',
}) => {
  const { colors } = useTheme();

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <BrandMark size={markSize} tone={tone} />
      <div className="flex flex-col leading-tight">
        <BrandWordmark fontSize={fontSize} tone={tone} />
        {subtitle && (
          <span
            className="text-[9px] font-bold tracking-[0.18em] uppercase mt-0.5"
            style={{ color: colors.textMuted }}
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
};
