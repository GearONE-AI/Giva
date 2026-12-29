import React, { useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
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
  const [copied, setCopied] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const copyId = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copyPrompt = (prompt: string) => {
    navigator.clipboard.writeText(prompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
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
              <code className="text-xs font-mono truncate" style={{ color: colors.text }}>
                {asset.id}
              </code>
              <IconButton
                size="xs"
                variant="ghost"
                onClick={() => copyId(asset.id)}
                aria-label="Copy job ID"
                title="Copy job ID"
              >
                {copied ? <Check size={12} style={{ color: colors.success }} /> : <Copy size={12} />}
              </IconButton>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Trash2 size={14} />}
                onClick={() => onDelete(asset)}
              >
                Delete
              </Button>
              <a href={asset.url} download target="_blank" rel="noopener noreferrer">
                <Button variant="primary" size="sm" leftIcon={<Download size={14} />}>
                  Download
                </Button>
              </a>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
};
