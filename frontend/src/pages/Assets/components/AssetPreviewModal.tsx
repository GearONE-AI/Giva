import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Copy, Download, RotateCcw, Trash2 } from 'lucide-react';
import { MediaImage, MediaVideo } from '../../../components/common/MediaVideo';
import { useTheme } from '../../../theme';
import { Badge } from '../../../components/common/Badge';
import { Button, IconButton } from '../../../components/common/Button';
import { Modal } from '../../../components/common/Modal';
import { formatAssetTimestamp, type Asset } from '../hooks/useAssets';

interface AssetPreviewModalProps {
  asset: Asset | null;
  onClose: () => void;
  onDelete: (asset: Asset) => void;
}

export const AssetPreviewModal: React.FC<AssetPreviewModalProps> = ({ asset, onClose, onDelete }) => {
  const { colors } = useTheme();
  const navigate = useNavigate();
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    if (!asset || downloading) return;
    setDownloading(true);
    try {
      const response = await fetch(asset.url, {
        headers: { 'ngrok-skip-browser-warning': 'true' },
      });
      if (!response.ok) throw new Error('Download failed');
      const blob = await response.blob();
      const urlExt = asset.url.split('?')[0].split('.').pop()?.toLowerCase();
      const ext =
        urlExt && urlExt.length <= 5
          ? urlExt
          : asset.kind === 'video'
            ? 'mp4'
            : 'png';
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

  const copyPrompt = (prompt: string) => {
    navigator.clipboard.writeText(prompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  const handleRecreate = () => {
    if (!asset) return;
    const target = asset.kind === 'video' ? '/videos' : '/images';
    navigate(target, { state: { prompt: asset.prompt ?? '' } });
    onClose();
  };

  return (
    <Modal
      isOpen={asset !== null}
      onClose={onClose}
      title={asset?.kind === 'video' ? 'Video' : 'Image'}
      subtitle={asset ? formatAssetTimestamp(asset.createdAt) : undefined}
      maxWidth="2xl"
    >
      {asset && (
        <div className="space-y-4">
          <div className="rounded-2xl overflow-hidden bg-black flex items-center justify-center max-h-[65vh]">
            {asset.kind === 'image' ? (
              <MediaImage
                src={asset.url}
                alt={`Generated image ${asset.id}`}
                className="max-h-[65vh] w-auto max-w-full object-contain"
              />
            ) : (
              <MediaVideo
                src={asset.url}
                controls
                autoPlay
                loop
                playsInline
                className="max-h-[65vh] w-full object-contain"
              />
            )}
          </div>

          {asset.prompt && (
            <div
              className="rounded-xl p-3 flex items-start justify-between gap-3"
              style={{
                backgroundColor: colors.secondarySoft,
                border: `1px solid ${colors.borderLight}`,
              }}
            >
              <div className="min-w-0 flex-1">
                <span
                  className="block text-[10px] font-semibold uppercase tracking-wider mb-1"
                  style={{ color: colors.textMuted }}
                >
                  Prompt
                </span>
                <p className="text-xs leading-relaxed break-words" style={{ color: colors.text }}>
                  {asset.prompt}
                </p>
              </div>
              <IconButton
                size="xs"
                variant="ghost"
                onClick={() => copyPrompt(asset.prompt!)}
                aria-label="Copy prompt"
                title="Copy prompt"
              >
                {copiedPrompt ? <Check size={12} style={{ color: colors.success }} /> : <Copy size={12} />}
              </IconButton>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Badge variant="neutral" size="sm">
                {asset.kind}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              {asset.prompt && (
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<RotateCcw size={14} />}
                  onClick={handleRecreate}
                >
                  Recreate
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Trash2 size={14} />}
                onClick={() => onDelete(asset)}
              >
                Delete
              </Button>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Download size={14} />}
                isLoading={downloading}
                onClick={() => void handleDownload()}
              >
                {downloading ? 'Downloading…' : 'Download'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
};
