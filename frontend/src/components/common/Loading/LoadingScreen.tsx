import React, { useEffect, useState } from 'react';
import { useTheme } from '../../../theme';
import { BrandMark } from '../Brand';
import { usePageLoading } from './PageLoadingContext';

export interface LoadingScreenProps {
  /** Key that triggers a brief re-check when changed (e.g. route pathname). */
  watchKey?: string;
}

const MAX_WAIT_MS = 6000;

/**
 * Full-screen logo-only loading overlay.
 * Remains visible until fonts, layout/paint, and any active page data loads finish
 * (with a safety timeout so a slow/failing endpoint never blocks the UI forever).
 */
export const LoadingScreen: React.FC<LoadingScreenProps> = ({ watchKey }) => {
  const { colors, mode } = useTheme();
  const isDark = mode === 'dark';
  const { pendingCount } = usePageLoading();

  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);
  const [layoutReady, setLayoutReady] = useState(false);
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let raf1 = 0;
    let raf2 = 0;

    setVisible(true);
    setFading(false);
    setLayoutReady(false);
    setTimedOut(false);

    const maxTimer = window.setTimeout(() => {
      if (!cancelled) setTimedOut(true);
    }, MAX_WAIT_MS);

    const finishLayout = () => {
      if (cancelled) return;
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          if (!cancelled) setLayoutReady(true);
        });
      });
    };

    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    fontsReady.then(finishLayout, finishLayout);

    return () => {
      cancelled = true;
      window.clearTimeout(maxTimer);
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [watchKey]);

  useEffect(() => {
    if (!visible) return;
    if (!(timedOut || (layoutReady && pendingCount === 0))) return;

    setFading(true);
    const fadeTimer = window.setTimeout(() => {
      setVisible(false);
    }, 260);
    return () => window.clearTimeout(fadeTimer);
  }, [visible, layoutReady, pendingCount, timedOut]);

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
        <span
          className="absolute w-28 h-28 rounded-full animate-ping opacity-20"
          style={{
            backgroundColor: colors.accent,
            animationDuration: '1.8s',
          }}
        />
        <span
          className="absolute w-24 h-24 rounded-full border-2 border-transparent animate-spin"
          style={{
            borderTopColor: colors.accent,
            borderRightColor: `${colors.accent}44`,
            animationDuration: '1.6s',
          }}
        />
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
