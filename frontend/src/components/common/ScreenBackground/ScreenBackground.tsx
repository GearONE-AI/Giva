import React from 'react';
import { useTheme } from '../../../theme';

export interface ScreenBackgroundProps {
  children?: React.ReactNode;
  className?: string;
}

/**
 * Uniform, quiet procedural dot lattice. Keeps every page visually consistent.
 */
export const ScreenBackground: React.FC<ScreenBackgroundProps> = ({ children, className = '' }) => {
  const { colors, mode } = useTheme();
  const isDark = mode === 'dark';
  const dot = isDark ? 'rgba(255,255,255,0.055)' : 'rgba(15,23,42,0.035)';
  const dots = `radial-gradient(${dot} 1px, transparent 1.2px)`;

  return (
    <div
      className={`relative isolate min-h-screen w-full overflow-x-hidden transition-colors duration-300 ${className}`}
      style={{ backgroundColor: colors.bg, color: colors.text }}
    >
      <div aria-hidden="true" className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            backgroundColor: colors.bg,
            backgroundImage: dots,
            backgroundSize: '26px 26px',
          }}
        />
      </div>

      {children}
    </div>
  );
};
