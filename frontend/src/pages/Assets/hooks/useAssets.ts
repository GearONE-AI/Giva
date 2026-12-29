import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, apiUrl, type Job } from '../../../api';

export type AssetKind = 'image' | 'video';
export type Filter = 'all' | AssetKind;

export interface Asset {
  id: string;
  kind: AssetKind;
  url: string;
  createdAt: string;
  prompt?: string;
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
  const payload = job.result?.payload as Record<string, unknown> | undefined;
  const rawPrompt =
    typeof job.result?.prompt === 'string'
      ? job.result.prompt
      : typeof payload?.prompt === 'string'
        ? payload.prompt
        : undefined;
  const prompt = rawPrompt?.trim() || undefined;
  return { id: job.job_id, kind, url, createdAt: job.created_at, prompt };
}

export function formatAssetTimestamp(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function useAssets() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const [selected, setSelected] = useState<Asset | null>(null);
  const [assetToDelete, setAssetToDelete] = useState<Asset | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [loadedAssets, setLoadedAssets] = useState<Set<string>>(() => new Set());

  const markAssetLoaded = useCallback((id: string) => {
    setLoadedAssets((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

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

  return {
    assets,
    visible,
    counts,
    loading,
    failed,
    filter,
    setFilter,
    selected,
    setSelected,
    assetToDelete,
    deleting,
    deleteError,
    loadedAssets,
    markAssetLoaded,
    load,
    requestDelete,
    closeConfirmDialog,
    handleConfirmDelete,
  };
}
