import React, { useId } from 'react';
import { useTheme } from '../../../theme';

export interface BrandMarkProps {
  size?: number;
  className?: string;
  tone?: 'auto' | 'light' | 'dark';
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  size = 28,
  className = '',
  tone = 'auto',
}) => {
  const { mode, colors } = useTheme();
  const isDark = tone === 'dark' || (tone === 'auto' && mode === 'dark');
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const arcId = `arcGrad-${uid}`;
  const figureId = `figureGrad-${uid}`;

  const { accent, arcGradient, figureGradient } = colors.brand;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-300 hover:scale-105 ${className}`}
      aria-label="GearONE Brand Mark"
    >
      <defs>
        <linearGradient id={arcId} x1="85%" y1="0%" x2="15%" y2="100%">
          <stop offset="0%" stopColor={arcGradient[0]} />
          <stop offset="25%" stopColor={arcGradient[1]} />
          <stop offset="60%" stopColor={arcGradient[2]} />
          <stop offset="100%" stopColor={arcGradient[3]} />
        </linearGradient>
        <linearGradient id={figureId} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={figureGradient[0]} />
          <stop offset="100%" stopColor={figureGradient[1]} />
        </linearGradient>
        <filter id={`glow-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Signature Tapered Outer Arc */}
      <path
        d="M 86 20 A 44 44 0 1 0 66 94 C 36 90 14 70 16 48 C 18 30 36 18 58 14 C 68 12 78 14 86 20 Z"
        fill={`url(#${arcId})`}
      />

      {/* Dynamic Cyan / Sky Growth Node Orb */}
      <circle
        cx="58"
        cy="30"
        r="8"
        fill={accent}
        filter={isDark ? `url(#glow-${uid})` : undefined}
      />

      {/* Ascending Figure & Precision Stroke */}
      <path
        d="M 24 62 C 40 58 62 50 78 40 C 74 50 68 56 64 62 C 60 74 56 84 52 94 L 44 94 C 46 82 50 72 52 66 C 42 66 32 65 24 62 Z"
        fill={`url(#${figureId})`}
      />
    </svg>
  );
};
