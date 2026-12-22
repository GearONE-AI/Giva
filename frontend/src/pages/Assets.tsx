import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Clock,
  Copy,
  Download,
  FolderOpen,
  Image as ImageIcon,
  Play,
  RefreshCw,
  Trash2,
  Video as VideoIcon,
} from 'lucide-react';
import { api, apiUrl, type Job } from '../api';
import { useTheme } from '../theme';
import { Badge } from '../components/common/Badge';
import { Button, IconButton } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { Spinner } from '../components/common/Loading';
import { ConfirmDialog, Modal } from '../components/common/Modal';
import { SegmentedControl } from '../components/common/Tabs';

type AssetKind = 'image' | 'video';
type Filter = 'all' | AssetKind;

interface Asset {
  id: string;
  kind: AssetKind;
  url: string;
  createdAt: string;
}

const IMAGE_EXT = /\.(png|jpe?g|webp|gif|avif)(\?|#|$)/i;
const VIDEO_EXT = /\.(mp4|webm|mov|m4v|mkv)(\?|#|$)/i;

/** Only same-origin paths and http(s) URLs may be rendered into src/href. */
function safeUrl(output: string): string | null {
  const resolved = apiUrl(output);
  if (resolved.startsWith('/') && !resolved.startsWith('//')) return resolved;
  try {
    const parsed = new URL(resolved);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

function toAsset(job: Job): Asset | null {
  if (job.status !== 'COMPLETED') return null;
  const output = job.result?.output;
  if (typeof output !== 'string') return null;

  const kindField = typeof job.result?.kind === 'string' ? job.result.kind.toLowerCase() : '';
  let kind: AssetKind | null = null;
  if (kindField.includes('video') || VIDEO_EXT.test(output)) kind = 'video';
  else if (kindField.includes('image') || IMAGE_EXT.test(output)) kind = 'image';
  if (!kind) return null;

  const url = safeUrl(output);
  if (!url) return null;
  return { id: job.job_id, kind, url, createdAt: job.created_at };
}

function formatTimestamp(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function AssetsPage() {
  const { colors } = useTheme();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const [selected, setSelected] = useState<Asset | null>(null);
  const [copied, setCopied] = useState(false);
  const [assetToDelete, setAssetToDelete] = useState<Asset | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setFailed(false);
    api.jobs()
      .then((response) => {
        const next = response.data
          .map(toAsset)
          .filter((item): item is Asset => item !== null)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setAssets(next);
      })
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(
    () => ({
      all: assets.length,
      image: assets.filter((a) => a.kind === 'image').length,
      video: assets.filter((a) => a.kind === 'video').length,
    }),
    [assets],
  );

  const visible = filter === 'all' ? assets : assets.filter((a) => a.kind === filter);

  const copyId = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const closeModal = () => {
    setSelected(null);
  };

  const requestDelete = (asset: Asset) => {
    setDeleteError(null);
    setAssetToDelete(asset);
  };

  const closeConfirmDialog = () => {
    if (deleting) return;
    setAssetToDelete(null);
    setDeleteError(null);
  };

  const handleConfirmDelete = async () => {
    if (!assetToDelete) return;
    const targetId = assetToDelete.id;
    setDeleting(true);
    setDeleteError(null);
    try {
      await api.deleteJob(targetId);
      setAssets((prev) => prev.filter((item) => item.id !== targetId));
      setAssetToDelete(null);
      if (selected?.id === targetId) setSelected(null);
    } catch {
      setDeleteError('Failed to delete asset. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b"
        style={{ borderColor: colors.borderLight }}
      >
        <div>
          <h2 className="text-lg font-bold tracking-tight" style={{ color: colors.text }}>
            Assets
          </h2>
          <p className="text-xs mt-1" style={{ color: colors.textSecondary }}>
            Every image and video generated on this node.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <SegmentedControl<Filter>
            size="sm"
            fullWidth={false}
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: `All ${counts.all}` },
              { value: 'image', label: `Images ${counts.image}` },
              { value: 'video', label: `Videos ${counts.video}` },
            ]}
          />
          <IconButton size="sm" variant="ghost" onClick={load} aria-label="Refresh assets" title="Refresh">
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </IconButton>
        </div>
      </div>

      {loading && assets.length === 0 ? (
        <div className="flex justify-center py-24">
          <Spinner size={32} />
        </div>
      ) : failed && assets.length === 0 ? (
        <EmptyState
          icon={<FolderOpen size={36} />}
          title="Unable to load assets"
          description="The gateway could not be reached. Check the connection and try again."
          action={
            <Button variant="outline" size="sm" onClick={load}>
              Retry
            </Button>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<FolderOpen size={36} />}
          title="No assets yet"
          description="Images and videos you generate will be collected here."
          action={
            <Link to={filter === 'video' ? '/videos' : '/images'}>
              <Button variant="primary" size="sm">
                {filter === 'video' ? 'Open Video Studio' : 'Open Image Studio'}
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] sm:grid-cols-[repeat(auto-fit,minmax(200px,1fr))] lg:grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3 sm:gap-4">
          {visible.map((asset) => (
            <button
              key={asset.id}
              type="button"
              onClick={() => setSelected(asset)}
              className="group text-left rounded-2xl overflow-hidden cursor-pointer transition-transform duration-200 hover:-translate-y-0.5"
              style={{ border: `1px solid ${colors.borderLight}`, backgroundColor: colors.secondarySoft }}
            >
              <div className="relative aspect-square bg-black/80 flex items-center justify-center overflow-hidden">
                {asset.kind === 'image' ? (
                  <img
                    src={asset.url}
                    alt={`Generated image ${asset.id}`}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <>
                    <video
                      src={asset.url}
                      muted
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-cover pointer-events-none"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                      <div className="w-10 h-10 rounded-full bg-white/25 backdrop-blur-md flex items-center justify-center text-white">
                        <Play size={16} fill="currentColor" />
                      </div>
                    </div>
                  </>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    requestDelete(asset);
                  }}
                  aria-label="Delete asset"
                  title="Delete asset"
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/60 hover:bg-red-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="px-3 py-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="block text-[11px] font-mono font-semibold truncate" style={{ color: colors.text }}>
                    {asset.id.slice(0, 12)}…
                  </span>
                  <span className="flex items-center gap-1 text-[10px] mt-0.5" style={{ color: colors.textMuted }}>
                    <Clock size={10} />
                    {formatTimestamp(asset.createdAt)}
                  </span>
                </div>
                <span style={{ color: colors.textSecondary }}>
                  {asset.kind === 'image' ? <ImageIcon size={14} /> : <VideoIcon size={14} />}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      <Modal
        isOpen={selected !== null}
        onClose={closeModal}
        title={selected?.kind === 'video' ? 'Video' : 'Image'}
        subtitle={selected ? formatTimestamp(selected.createdAt) : undefined}
        maxWidth="2xl"
      >
        {selected && (
          <div className="space-y-4">
            <div className="rounded-2xl overflow-hidden bg-black flex items-center justify-center max-h-[65vh]">
              {selected.kind === 'image' ? (
                <img
                  src={selected.url}
                  alt={`Generated image ${selected.id}`}
                  className="max-h-[65vh] w-auto max-w-full object-contain"
                />
              ) : (
                <video
                  src={selected.url}
                  controls
                  autoPlay
                  loop
                  playsInline
                  className="max-h-[65vh] w-full object-contain"
                />
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <Badge variant="neutral" size="sm">
                  {selected.kind}
                </Badge>
                <code className="text-xs font-mono truncate" style={{ color: colors.text }}>
                  {selected.id}
                </code>
                <IconButton
                  size="xs"
                  variant="ghost"
                  onClick={() => copyId(selected.id)}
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
                  onClick={() => requestDelete(selected)}
                >
                  Delete
                </Button>
                <a href={selected.url} download target="_blank" rel="noopener noreferrer">
                  <Button variant="primary" size="sm" leftIcon={<Download size={14} />}>
                    Download
                  </Button>
                </a>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={assetToDelete !== null}
        onClose={closeConfirmDialog}
        onConfirm={handleConfirmDelete}
        title="Delete asset"
        description="This will permanently delete this asset and its generated file. This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        loading={deleting}
        error={deleteError}
      />
    </div>
  );
}
