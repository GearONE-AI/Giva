import React from 'react';
import { Link } from 'react-router-dom';
import { FolderOpen, RefreshCw } from 'lucide-react';
import { Button, IconButton } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { Spinner } from '../../components/common/Loading';
import { useReportPageLoading } from '../../components/common/Loading/PageLoadingContext';
import { ConfirmDialog } from '../../components/common/Modal';
import { SegmentedControl } from '../../components/common/Tabs';
import { useAssets, type Filter } from './hooks/useAssets';
import { AssetCard } from './components/AssetCard';
import { AssetPreviewModal } from './components/AssetPreviewModal';

export default function AssetsPage() {
  const {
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
  } = useAssets();
  useReportPageLoading('assets', loading);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end gap-3">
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
        <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(200px,1fr))] lg:grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3 sm:gap-4">
          {visible.map((asset) => (
            <AssetCard
              key={asset.id}
              asset={asset}
              loaded={loadedAssets.has(asset.id)}
              onLoaded={markAssetLoaded}
              onSelect={setSelected}
              onDelete={requestDelete}
            />
          ))}
        </div>
      )}

      <AssetPreviewModal
        asset={selected}
        onClose={() => setSelected(null)}
        onDelete={requestDelete}
      />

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
