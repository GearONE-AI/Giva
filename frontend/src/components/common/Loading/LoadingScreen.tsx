import React, { useEffect, useState } from 'react';
import { useTheme } from '../../../theme';
import { BrandMark } from '../Brand';

export interface LoadingScreenProps {
  /** Key that triggers a brief re-check when changed (e.g. route pathname). */
  watchKey?: string;
}

/**
 * Full-screen logo-only loading overlay.
 * Remains visible until the browser has completed layout/paint (and fonts are ready)
 * for the current screen, then fades out smoothly.
 */
export const LoadingScreen: React.FC<LoadingScreenProps> = ({ watchKey }) => {
  const { colors, mode } = useTheme();
  const isDark = mode === 'dark';
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let raf1 = 0;
    let raf2 = 0;
    let fadeTimer: number | undefined;

    setVisible(true);
    setFading(false);

    const finish = () => {
      if (cancelled) return;
      // Wait two animation frames after fonts are ready to ensure layout & paint are done.
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          if (cancelled) return;
          setFading(true);
          fadeTimer = window.setTimeout(() => {
            if (!cancelled) setVisible(false);
          }, 260);
        });
      });
    };

    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    fontsReady.then(finish, finish);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      if (fadeTimer) window.clearTimeout(fadeTimer);
    };
  }, [watchKey]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-label="Loading"
      className={`fixed inset-0 z-[9999] flex items-center justify-center backdrop-blur-md transition-opacity duration-300 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        backgroundColor: isDark ? 'rgba(5, 7, 13, 0.78)' : 'rgba(248, 250, 252, 0.78)',
      }}
    >
      <div className="relative flex items-center justify-center">
        {/* Expanding ambient ring */}
        <span
          className="absolute w-28 h-28 rounded-full animate-ping opacity-20"
          style={{
            backgroundColor: colors.accent,
            animationDuration: '1.8s',
          }}
        />
        {/* Rotating subtle halo */}
        <span
          className="absolute w-24 h-24 rounded-full border-2 border-transparent animate-spin"
          style={{
            borderTopColor: colors.accent,
            borderRightColor: `${colors.accent}44`,
            animationDuration: '1.6s',
          }}
        />
        {/* Animated BrandMark */}
        <div
          className="relative flex items-center justify-center animate-pulse"
          style={{ animationDuration: '1.6s' }}
        >
          <BrandMark size={64} />
        </div>
      </div>
    </div>
  );
};
