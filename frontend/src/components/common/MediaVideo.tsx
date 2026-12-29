import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

const NGROK_HOST_PATTERN = /ngrok(?:-free)?\.(?:app|dev|io)/i;

function isNgrokUrl(src: string): boolean {
  try {
    return NGROK_HOST_PATTERN.test(new URL(src, window.location.href).hostname);
  } catch {
    return false;
  }
}

function useResolvedMediaSrc(src?: string): string | undefined {
  const needsProxy = Boolean(src && isNgrokUrl(src));
  const [resolvedSrc, setResolvedSrc] = useState<string | undefined>(needsProxy ? undefined : src);

  useEffect(() => {
    if (!src || !needsProxy) {
      setResolvedSrc(src);
      return;
    }

    let cancelled = false;
    let objectUrl: string | null = null;
    const controller = new AbortController();

    setResolvedSrc(undefined);

    fetch(src, {
      headers: { 'ngrok-skip-browser-warning': 'true' },
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load media: ${res.status}`);
        return res.blob();
      })
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setResolvedSrc(objectUrl);
      })
      .catch(() => {
        if (!cancelled) setResolvedSrc(src);
      });

    return () => {
      cancelled = true;
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src, needsProxy]);

  return resolvedSrc;
}

export interface MediaVideoProps extends React.VideoHTMLAttributes<HTMLVideoElement> {
  src?: string;
}

/**
 * Renders a <video> element that works behind ngrok free-tier interstitials.
 * Browser media tags cannot attach custom headers like `ngrok-skip-browser-warning`,
 * so ngrok URLs are fetched into an object URL first. Non-ngrok URLs stream directly.
 * Shows a loading overlay until the video has loaded.
 */
export function MediaVideo({ src, className, onLoadedData, onCanPlay, onError, ...props }: MediaVideoProps) {
  const resolvedSrc = useResolvedMediaSrc(src);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setIsReady(false);
  }, [src]);

  const showLoading = Boolean(src) && (!resolvedSrc || !isReady);

  return (
    <div className="relative w-full h-full">
      <video
        src={resolvedSrc}
        className={className}
        onLoadedData={(e) => {
          setIsReady(true);
          onLoadedData?.(e);
        }}
        onCanPlay={(e) => {
          setIsReady(true);
          onCanPlay?.(e);
        }}
        onError={(e) => {
          setIsReady(true);
          onError?.(e);
        }}
        {...props}
      />
      {showLoading && (
        <div
          aria-live="polite"
          className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/25 backdrop-blur-[2px] text-white/90 pointer-events-none"
        >
          <Loader2 className="w-6 h-6 animate-spin" />
          <span className="text-xs font-medium tracking-wide">Loading...</span>
        </div>
      )}
    </div>
  );
}

export interface MediaImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
}

/**
 * Renders an <img> element that works behind ngrok free-tier interstitials.
 * Shows a loading overlay until the image has loaded.
 */
export function MediaImage({ src, className, onLoad, onError, ...props }: MediaImageProps) {
  const resolvedSrc = useResolvedMediaSrc(src);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setIsReady(false);
  }, [src]);

  const showLoading = Boolean(src) && (!resolvedSrc || !isReady);

  return (
    <div className="relative w-full h-full">
      <img
        src={resolvedSrc}
        className={className}
        onLoad={(e) => {
          setIsReady(true);
          onLoad?.(e);
        }}
        onError={(e) => {
          setIsReady(true);
          onError?.(e);
        }}
        {...props}
      />
      {showLoading && (
        <div
          aria-live="polite"
          className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/25 backdrop-blur-[2px] text-white/90 pointer-events-none"
        >
          <Loader2 className="w-6 h-6 animate-spin" />
          <span className="text-xs font-medium tracking-wide">Loading...</span>
        </div>
      )}
    </div>
  );
}
