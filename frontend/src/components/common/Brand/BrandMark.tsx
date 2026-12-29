import React, { useId } from 'react';
import { useTheme } from '../../../theme';

export interface BrandMarkProps {
  size?: number;
  className?: string;
  tone?: 'auto' | 'light' | 'dark';
  animated?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  size = 28,
  className = '',
  tone = 'auto',
  animated = false,
}) => {
  const { mode, colors } = useTheme();
  const isDark = tone === 'dark' || (tone === 'auto' && mode === 'dark');
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const arcId = `arcGrad-${uid}`;
  const figureId = `figureGrad-${uid}`;
  const glowId = `glow-${uid}`;

  const { accent, arcGradient, figureGradient } = colors.brand;
  const arcStops = animated
    ? ['#38bdf8', '#60a5fa', '#818cf8', '#c084fc']
    : arcGradient;
  const figureStops = animated
    ? ['#e0f2fe', '#ffffff']
    : figureGradient;
  const orbColor = animated ? '#7dd3fc' : accent;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 overflow-visible transition-transform duration-300 ${
        animated ? '' : 'hover:scale-105'
      } ${className}`}
      aria-label="GearONE Brand Mark"
    >
      <defs>
        <linearGradient id={arcId} x1="85%" y1="0%" x2="15%" y2="100%">
          <stop offset="0%" stopColor={arcStops[0]} />
          <stop offset="25%" stopColor={arcStops[1]} />
          <stop offset="60%" stopColor={arcStops[2]} />
          <stop offset="100%" stopColor={arcStops[3]} />
        </linearGradient>
        <linearGradient id={figureId} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={figureStops[0]} />
          <stop offset="100%" stopColor={figureStops[1]} />
        </linearGradient>
        <filter id={glowId} x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        {animated && (
          <style>{`
            @keyframes g1-arc-sweep-${uid} {
              0% { opacity: 0.25; transform: rotate(-18deg) scale(0.92); }
              45% { opacity: 1; transform: rotate(0deg) scale(1); }
              80% { opacity: 1; transform: rotate(0deg) scale(1); }
              100% { opacity: 0.25; transform: rotate(-18deg) scale(0.92); }
            }
            @keyframes g1-ball-drop-${uid} {
              0% { transform: translateY(-22px) scale(0.65); opacity: 0; }
              28% { transform: translateY(0px) scale(1.08); opacity: 1; }
              40% { transform: translateY(-6px) scale(0.98); opacity: 1; }
              52% { transform: translateY(0px) scale(1); opacity: 1; }
              82% { transform: translateY(0px) scale(1); opacity: 1; }
              100% { transform: translateY(-22px) scale(0.65); opacity: 0; }
            }
            @keyframes g1-figure-glow-${uid} {
              0%, 100% { opacity: 0.72; }
              50% { opacity: 1; }
            }
            .g1-arc-${uid} {
              transform-origin: 50px 50px;
              animation: g1-arc-sweep-${uid} 2.6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
            }
            .g1-ball-${uid} {
              transform-origin: 58px 30px;
              animation: g1-ball-drop-${uid} 2.6s cubic-bezier(0.22, 1, 0.36, 1) infinite;
            }
            .g1-fig-${uid} {
              animation: g1-figure-glow-${uid} 2.6s ease-in-out infinite;
            }
          `}</style>
        )}
      </defs>

      {/* Signature Tapered Outer Arc */}
      <path
        className={animated ? `g1-arc-${uid}` : undefined}
        d="M 86 20 A 44 44 0 1 0 66 94 C 36 90 14 70 16 48 C 18 30 36 18 58 14 C 68 12 78 14 86 20 Z"
        fill={`url(#${arcId})`}
      />

      {/* Dynamic Cyan / Sky Growth Node Orb */}
      <circle
        className={animated ? `g1-ball-${uid}` : undefined}
        cx="58"
        cy="30"
        r="8.5"
        fill={orbColor}
        filter={isDark || animated ? `url(#${glowId})` : undefined}
      />

      {/* Ascending Figure & Precision Stroke */}
      <path
        className={animated ? `g1-fig-${uid}` : undefined}
        d="M 24 62 C 40 58 62 50 78 40 C 74 50 68 56 64 62 C 60 74 56 84 52 94 L 44 94 C 46 82 50 72 52 66 C 42 66 32 65 24 62 Z"
        fill={`url(#${figureId})`}
      />
    </svg>
  );
};
