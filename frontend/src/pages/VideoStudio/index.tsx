import React from 'react';
import { Clock, Film, Gem, Plus, Shuffle, Video, X, Zap } from 'lucide-react';
import { MediaVideo } from '../../components/common/MediaVideo';
import type { VideoDuration } from '../../settings';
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
import { ASPECT_RATIOS, useVideoStudio, type ResolutionTier } from './hooks/useVideoStudio';
import { ChipDropdown, ScreenIcon } from '../ImageStudio/components/ChipDropdown';

const IDEAS = [
  { label: 'Neon aerial', text: 'A slow aerial camera tracking shot across neon-lit skyscrapers at dusk with reflections on wet asphalt' },
  { label: 'Ocean sunrise', text: 'Gentle waves rolling onto an empty beach at sunrise, slow dolly in, warm golden light, cinematic' },
  { label: 'Product orbit', text: 'Smooth 360 degree orbit around a matte black watch on a marble surface, soft studio lighting' },
  { label: 'Rainy street', text: 'Handheld shot walking down a rainy Tokyo alley at night, glowing signs, shallow depth of field' },
];

const RESOLUTION_OPTIONS: { value: ResolutionTier; label: string }[] = [
  { value: '480p', label: '480p' },
  { value: '720p', label: '720p' },
];

const DURATION_OPTIONS: { value: VideoDuration; label: string }[] = [
  { value: '5', label: '5s' },
  { value: '10', label: '10s' },
];

export default function VideoStudio() {
  const s = useVideoStudio();

  return (
    <StudioLayout
      hero={
        s.idle ? (
          <StudioHero
            icon={<Video size={28} />}
            title="What will you animate?"
            description="Describe the motion and render a clip locally. Add a start frame to guide the first image."
            carousel={s.history.items.slice(0, 5).map((item) => ({
              label: `Recent video ${formatTimestamp(item.createdAt)}`,
              mediaUrl: item.url,
              kind: 'video',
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
            <MediaVideo
              key={s.shown.id}
              controls
              autoPlay
              loop
              playsInline
              preload="metadata"
              src={s.shown.url}
              className="max-h-full max-w-full rounded-2xl bg-black"
              style={{ boxShadow: '0 24px 60px rgba(0,0,0,0.55)' }}
            />
          ) : s.failed ? (
            <StageError
              title="Generation failed"
              message={s.job?.error || s.error || 'Something went wrong while rendering the video.'}
            />
          ) : (
            <StageLoading
              ratio="16 / 9"
              title="Synthesizing frames"
              description="GearONE is rendering your video. You can leave this page open."
              job={s.job}
            />
          )}
        </Stage>
      }
      composer={
        <Composer
          label="Video prompt"
          value={s.prompt}
          onChange={s.setPrompt}
          onSubmit={s.generate}
          onPasteImage={s.setReferenceFile}
          placeholder="Describe camera movement, pacing and visual transitions..."
          loading={s.loading}
          disabled={!s.prompt.trim()}
          submitLabel={s.loading ? 'Rendering' : 'Generate'}
          submitIcon={<Film size={16} />}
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
                {s.refFile ? 'Frame' : ''}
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
                label={s.resolution}
                value={s.resolution}
                options={RESOLUTION_OPTIONS}
                onChange={s.setResolution}
              />
              <ChipDropdown
                icon={<Clock size={13} />}
                label={`${s.duration}s`}
                value={s.duration}
                options={DURATION_OPTIONS}
                onChange={s.setDuration}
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
            </>
          }
          extras={
            <>
              {s.refPreview && s.refFile && (
                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-2">
                  <img src={s.refPreview} alt="Reference preview" className="h-12 w-12 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1 text-xs">
                    <div className="truncate font-medium text-white/90">{s.refFile.name}</div>
                    <div className="text-white/50">Reference image for video</div>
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
