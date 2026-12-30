import React from 'react';
import { Gem, ImagePlus, Plus, Shuffle, Sparkles, WandSparkles, X, Zap } from 'lucide-react';
import { MediaImage } from '../../components/common/MediaVideo';
import type { ImageSize } from '../../settings';
import {
  Composer,
  IdeaCards,
  QueueStatusPill,
  StudioHero,
  Stage,
  StageCopyId,
  StageDownload,
  StageError,
  StageLoading,
  StudioLayout,
  ToggleChip,
  formatTimestamp,
} from '../../components/studio';
import { ASPECT_RATIOS, useImageStudio } from './hooks/useImageStudio';
import { ChipDropdown, ScreenIcon } from './components/ChipDropdown';

const IDEAS = [
  { label: 'Cyber helmet', text: 'A futuristic cybernetic helmet with luminous cyan neon circuits, 8k resolution, cinematic lighting' },
  { label: 'Misty forest', text: 'A misty ancient forest at sunrise, volumetric light rays, ultra detailed, photorealistic' },
  { label: 'Studio product', text: 'Minimal studio product shot of a matte black wireless speaker, soft shadows, shallow depth of field' },
  { label: 'Isometric city', text: 'Isometric miniature city at night, glowing windows, tilt-shift, soft pastel neon palette' },
];

const SIZE_OPTIONS: { value: ImageSize; label: string }[] = [
  { value: '512', label: '512p' },
  { value: '768', label: '768p' },
  { value: '1024', label: '1024p' },
];

export default function ImageStudio() {
  const s = useImageStudio();

  return (
    <StudioLayout
      hero={
        s.idle ? (
          <StudioHero
            icon={<ImagePlus size={28} />}
            title="What will you create?"
            description="Describe an image and render it on your own hardware. Pick a model and size right in the prompt box."
            carousel={s.history.items.slice(0, 5).map((item) => ({
              label: `Recent image ${formatTimestamp(item.createdAt)}`,
              mediaUrl: item.url,
              kind: 'image',
            }))}
            onCarouselSelect={(index) => s.setSelected(s.history.items[index] ?? null)}
          />
        ) : undefined
      }
      heroBelow={
        <div className="flex flex-col items-center gap-3">
          <QueueStatusPill jobId={s.job?.job_id} />
          <IdeaCards ideas={IDEAS} onPick={s.setPrompt} />
        </div>
      }
      stage={
        <Stage
          status={s.status}
          meta={s.shown ? formatTimestamp(s.shown.createdAt) : undefined}
          actions={
            s.shown && (
              <>
                <StageCopyId jobId={s.shown.id} />
                <StageDownload href={s.shown.url} />
              </>
            )
          }
        >
          {s.shown ? (
            <MediaImage
              src={s.shown.url}
              alt="Generated result"
              className="max-h-full max-w-full rounded-2xl object-contain"
              style={{ boxShadow: '0 24px 60px rgba(0,0,0,0.55)' }}
            />
          ) : s.failed ? (
            <StageError
              title="Generation failed"
              message={s.job?.error || s.error || 'Something went wrong while rendering the image.'}
            />
          ) : (
            <StageLoading
              ratio="1 / 1"
              title="Rendering image"
              description="GearONE local GPU worker is crafting your visual."
              job={s.job}
            />
          )}
        </Stage>
      }
      composer={
        <Composer
          label="Image prompt"
          value={s.prompt}
          onChange={s.setPrompt}
          onSubmit={s.generate}
          onPasteImage={s.setReferenceFile}
          placeholder="Describe the subject, style, lighting and camera angle..."
          loading={s.loading}
          disabled={!s.prompt.trim()}
          submitLabel={s.loading ? 'Generating' : 'Generate'}
          submitIcon={<WandSparkles size={16} />}
          chips={
            <>
              <input
                ref={s.fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={s.handlePickFile}
              />
              <ToggleChip
                active={Boolean(s.refFile)}
                onClick={() => s.fileInputRef.current?.click()}
                icon={<Plus size={14} />}
              >
                {s.refFile ? 'Image' : ''}
              </ToggleChip>
              <ChipDropdown
                icon={<ScreenIcon w={s.activeRatio.iconW} h={s.activeRatio.iconH} />}
                label={s.aspectRatio}
                value={s.aspectRatio}
                options={ASPECT_RATIOS.map((r) => ({
                  value: r.value,
                  label: r.label,
                  icon: <ScreenIcon w={r.iconW} h={r.iconH} />,
                }))}
                onChange={s.setAspectRatio}
              />
              <ChipDropdown
                icon={<Gem size={13} />}
                label={`${s.size}p`}
                value={s.size}
                options={SIZE_OPTIONS}
                onChange={s.setSize}
              />
              <ToggleChip
                active={s.showSeed || s.seed.trim() !== ''}
                onClick={() => s.setShowSeed((v) => !v)}
                icon={<Shuffle size={13} />}
              >
                {s.seed.trim() ? s.seed.trim() : 'Seed'}
              </ToggleChip>
              <ToggleChip
                active={s.turbo}
                onClick={() => s.setTurbo((v) => !v)}
                icon={<Zap size={13} />}
              >
                Turbo
              </ToggleChip>
              <ToggleChip
                active={s.enhance}
                onClick={() => s.setEnhance((v) => !v)}
                icon={<Sparkles size={13} />}
              >
                Enhance
              </ToggleChip>
            </>
          }
          extras={
            <>
              {s.refPreview && s.refFile && (
                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-2">
                  <img src={s.refPreview} alt="Reference preview" className="h-12 w-12 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1 text-xs">
                    <div className="truncate font-medium text-white/90">{s.refFile.name}</div>
                    <div className="text-white/50">Reference image for editing</div>
                  </div>
                  <button
                    type="button"
                    onClick={s.clearRefFile}
                    className="rounded-lg p-1.5 text-white/60 hover:bg-white/10 hover:text-white"
                    aria-label="Remove reference image"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}
              {s.showSeed && (
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
                  <Shuffle size={13} className="text-white/50" />
                  <input
                    type="number"
                    value={s.seed}
                    onChange={(e) => s.setSeed(e.target.value)}
                    placeholder="Random seed (leave empty for random)"
                    className="w-full bg-transparent text-xs text-white placeholder:text-slate-500 outline-none"
                  />
                  {s.seed && (
                    <button
                      type="button"
                      onClick={() => s.setSeed('')}
                      className="text-xs text-white/50 hover:text-white"
                    >
                      Clear
                    </button>
                  )}
                </div>
              )}
            </>
          }
        />
      }
    />
  );
}
