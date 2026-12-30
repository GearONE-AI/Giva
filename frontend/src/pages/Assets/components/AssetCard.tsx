import React, { useState } from 'react';
import { Clock, Download, Image as ImageIcon, Loader2, Play, Trash2, Video as VideoIcon } from 'lucide-react';
import { MediaImage, MediaVideo } from '../../../components/common/MediaVideo';
import { useTheme } from '../../../theme';
import { formatAssetTimestamp, type Asset } from '../hooks/useAssets';

interface AssetCardProps {
  asset: Asset;
  loaded: boolean;
  onLoaded: (id: string) => void;
  onSelect: (asset: Asset) => void;
  onDelete: (asset: Asset) => void;
}

export const AssetCard: React.FC<AssetCardProps> = ({ asset, loaded, onLoaded, onSelect, onDelete }) => {
  const { colors } = useTheme();
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (downloading) return;
    setDownloading(true);
    try {
      const response = await fetch(asset.url, {
        headers: { 'ngrok-skip-browser-warning': 'true' },
      });
      if (!response.ok) throw new Error('Download failed');
      const blob = await response.blob();
      const urlExt = asset.url.split('?')[0].split('.').pop()?.toLowerCase();
      const ext = urlExt && urlExt.length <= 5 ? urlExt : asset.kind === 'video' ? 'mp4' : 'png';
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = `gearone-${asset.id}.${ext}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
    } catch {
      window.open(asset.url, '_blank', 'noopener,noreferrer');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => onSelect(asset)}
      className="group text-left rounded-2xl overflow-hidden cursor-pointer transition-transform duration-200 hover:-translate-y-0.5"
      style={{ border: `1px solid ${colors.borderLight}`, backgroundColor: colors.secondarySoft }}
    >
      <div
        className={`relative aspect-square bg-black/80 flex items-center justify-center overflow-hidden ${
          !loaded ? 'animate-pulse' : ''
        }`}
      >
        {asset.kind === 'image' ? (
          <MediaImage
            src={asset.url}
            alt={`Generated image ${asset.id}`}
            loading="lazy"
            onLoad={() => onLoaded(asset.id)}
            onError={() => onLoaded(asset.id)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <>
            <MediaVideo
              src={asset.url}
              muted
              playsInline
              preload="metadata"
              onLoadedData={() => onLoaded(asset.id)}
              onCanPlay={() => onLoaded(asset.id)}
              onError={() => onLoaded(asset.id)}
              className="w-full h-full object-cover pointer-events-none"
            />
            {loaded && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                <div className="w-10 h-10 rounded-full bg-white/25 backdrop-blur-md flex items-center justify-center text-white">
                  <Play size={16} fill="currentColor" />
                </div>
              </div>
            )}
          </>
        )}
        <div className="absolute top-2 right-2 flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => void handleDownload(e)}
            disabled={downloading}
            aria-label="Download asset"
            title="Download asset"
            className="w-8 h-8 rounded-full bg-black/60 hover:bg-blue-600 disabled:opacity-70 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            {downloading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(asset);
            }}
            aria-label="Delete asset"
            title="Delete asset"
            className="w-8 h-8 rounded-full bg-black/60 hover:bg-red-600 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
      <div className="px-3 py-2.5 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="block text-[11px] font-medium truncate" style={{ color: colors.text }}>
            {asset.prompt || (asset.kind === 'video' ? 'Video' : 'Image')}
          </span>
          <span className="flex items-center gap-1 text-[10px] mt-0.5" style={{ color: colors.textMuted }}>
            <Clock size={10} />
            {formatAssetTimestamp(asset.createdAt)}
          </span>
        </div>
        <span style={{ color: colors.textSecondary }}>
          {asset.kind === 'image' ? <ImageIcon size={14} /> : <VideoIcon size={14} />}
        </span>
      </div>
    </button>
  );
};
