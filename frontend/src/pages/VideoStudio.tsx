import React, { useMemo, useRef, useState } from 'react';
import { Film, Upload, Video, X } from 'lucide-react';
import { api } from '../api';
import { useSettings, type VideoDuration } from '../settings';
import {
  ChipGroup,
  Composer,
  IdeaCards,
  StudioHero,
  jobToMedia,
  Stage,
  StageCopyId,
  StageDownload,
  StageError,
  StageLoading,
  StudioLayout,
  ToggleChip,
  formatTimestamp,
  useGenerationJob,
  useRecentMedia,
  type MediaItem,
} from '../components/studio';

const IDEAS = [
  { label: 'Neon aerial', text: 'A slow aerial camera tracking shot across neon-lit skyscrapers at dusk with reflections on wet asphalt' },
  { label: 'Ocean sunrise', text: 'Gentle waves rolling onto an empty beach at sunrise, slow dolly in, warm golden light, cinematic' },
  { label: 'Product orbit', text: 'Smooth 360 degree orbit around a matte black watch on a marble surface, soft studio lighting' },
  { label: 'Rainy street', text: 'Handheld shot walking down a rainy Tokyo alley at night, glowing signs, shallow depth of field' },
];

const DURATION_OPTIONS: { value: VideoDuration; label: string }[] = [
  { value: '5', label: '5s' },
  { value: '10', label: '10s' },
];

type VideoResolution = '864x480' | '1280x720' | '720x1280';

const RESOLUTION_OPTIONS: { value: VideoResolution; label: string; width: number; height: number }[] = [
  { value: '864x480', label: '480p', width: 864, height: 480 },
  { value: '1280x720', label: '720p', width: 1280, height: 720 },
  { value: '720x1280', label: '720p (9:16)', width: 720, height: 1280 },
];

export default function VideoStudio() {
  const { settings, update } = useSettings();
  const duration = settings.videoDuration;

  const [prompt, setPrompt] = useState('');
  const [resolution, setResolution] = useState<VideoResolution>('1280x720');
  const [selected, setSelected] = useState<MediaItem | null>(null);
  const [refFile, setRefFile] = useState<File | null>(null);
  const [refPreview, setRefPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { job, loading, error, start } = useGenerationJob();
  const history = useRecentMedia('video');

  const current = useMemo(() => jobToMedia(job, 'video'), [job]);
  const shown = selected ?? current;
  const failed = !selected && (job?.status === 'FAILED' || Boolean(error));
  const status = selected ? 'COMPLETED' : job?.status ?? (error ? 'FAILED' : null);

  function handlePickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (refPreview) URL.revokeObjectURL(refPreview);
    setRefFile(file);
    setRefPreview(URL.createObjectURL(file));
    e.target.value = '';
  }

  function clearRefFile() {
    if (refPreview) URL.revokeObjectURL(refPreview);
    setRefFile(null);
    setRefPreview(null);
  }

  function generate() {
    const text = prompt.trim();
    if (!text || loading) return;
    setSelected(null);
    const res = RESOLUTION_OPTIONS.find((o) => o.value === resolution) ?? RESOLUTION_OPTIONS[1];
    if (refFile) {
      const formData = new FormData();
      formData.append('image', refFile);
      formData.append('prompt', text);
      formData.append('duration', duration);
      formData.append('width', String(res.width));
      formData.append('height', String(res.height));
      formData.append('seed', '-1');
      void start(() => api.createVideoFromReference(formData), history.add);
      return;
    }
    void start(
      () =>
        api.createVideo({
          model: 'default',
          prompt: text,
          duration: Number(duration),
          width: res.width,
          height: res.height,
        }),
      history.add,
    );
  }

  const idle = !shown && !failed && !loading;

  return (
    <StudioLayout
      hero={
        idle ? (
          <StudioHero
            icon={<Video size={28} />}
            title="What will you animate?"
            description="Describe the motion and render a clip locally. Add a start frame to guide the first image."
            carousel={history.items.slice(0, 5).map((item) => ({
              label: `Recent video ${formatTimestamp(item.createdAt)}`,
              mediaUrl: item.url,
              kind: 'video',
            }))}
            onCarouselSelect={(index) => setSelected(history.items[index] ?? null)}
          />
        ) : undefined
      }
      heroBelow={
        <IdeaCards ideas={IDEAS} onPick={setPrompt} />
      }
      stage={
        <Stage
          status={status}
          meta={shown ? formatTimestamp(shown.createdAt) : undefined}
          actions={
            shown && (
              <>
                <StageCopyId jobId={shown.id} />
                <StageDownload href={shown.url} />
              </>
            )
          }
        >
          {shown ? (
            <video
              key={shown.id}
              controls
              autoPlay
              loop
              playsInline
              preload="metadata"
              src={shown.url}
              className="max-h-full max-w-full rounded-2xl bg-black"
              style={{ boxShadow: '0 24px 60px rgba(0,0,0,0.55)' }}
            />
          ) : failed ? (
            <StageError
              title="Generation failed"
              message={job?.error || error || 'Something went wrong while rendering the video.'}
            />
          ) : (
            <StageLoading
              ratio="16 / 9"
              title="Synthesizing frames"
              description="GearONE is rendering your video. You can leave this page open."
              job={job}
            />
          )}
        </Stage>
      }
      composer={
        <Composer
          label="Video prompt"
          value={prompt}
          onChange={setPrompt}
          onSubmit={generate}
          placeholder="Describe camera movement, pacing and visual transitions..."
          loading={loading}
          disabled={!prompt.trim()}
          submitLabel={loading ? 'Rendering' : 'Generate'}
          submitIcon={<Film size={16} />}
          chips={
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handlePickFile}
              />
              <ToggleChip
                active={Boolean(refFile)}
                onClick={() => fileInputRef.current?.click()}
                icon={<Upload size={13} />}
              >
                {refFile ? 'Change image' : 'Upload image'}
              </ToggleChip>
              <ChipGroup
                label="Length"
                options={DURATION_OPTIONS}
                value={duration}
                onChange={(v) => update({ videoDuration: v })}
              />
              <ChipGroup
                label="Resolution"
                options={RESOLUTION_OPTIONS}
                value={resolution}
                onChange={setResolution}
              />
            </>
          }
          extras={
            refPreview && refFile ? (
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-2">
                <img
                  src={refPreview}
                  alt="Reference preview"
                  className="h-12 w-12 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1 text-xs">
                  <div className="truncate font-medium text-white/90">{refFile.name}</div>
                  <div className="text-white/50">Reference image for video</div>
                </div>
                <button
                  type="button"
                  onClick={clearRefFile}
                  className="rounded-lg p-1.5 text-white/60 hover:bg-white/10 hover:text-white"
                  aria-label="Remove reference image"
                >
                  <X size={14} />
                </button>
              </div>
            ) : undefined
          }
        />
      }
    />
  );
}
