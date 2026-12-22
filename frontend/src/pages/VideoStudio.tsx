import React, { useMemo, useState } from 'react';
import { Film, Video } from 'lucide-react';
import { api } from '../api';
import { useSettings, type VideoDuration } from '../settings';
import {
  ChipGroup,
  Composer,
  ExtraField,
  IdeaCards,
  StudioHero,
  isHttpUrl,
  jobToMedia,
  Stage,
  StageCopyId,
  StageDownload,
  StageError,
  StageLoading,
  StaticChip,
  StudioLayout,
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

export default function VideoStudio() {
  const { settings, update } = useSettings();
  const duration = settings.videoDuration;

  const [prompt, setPrompt] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [selected, setSelected] = useState<MediaItem | null>(null);

  const { job, loading, error, start } = useGenerationJob();
  const history = useRecentMedia('video');

  const current = useMemo(() => jobToMedia(job, 'video'), [job]);
  const shown = selected ?? current;
  const failed = !selected && (job?.status === 'FAILED' || Boolean(error));
  const status = selected ? 'COMPLETED' : job?.status ?? (error ? 'FAILED' : null);

  const trimmedUrl = imageUrl.trim();
  const urlError = trimmedUrl && !isHttpUrl(trimmedUrl) ? 'Enter a valid http(s) image URL.' : '';

  function generate() {
    const text = prompt.trim();
    if (!text || loading || urlError) return;
    setSelected(null);
    void start(
      () =>
        api.createVideo({
          model: 'default',
          prompt: text,
          duration: Number(duration),
          width: 1280,
          height: 720,
          ...(trimmedUrl ? { image_url: trimmedUrl } : {}),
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
              description="Rendering can take a few minutes. You can leave this page open."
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
          disabled={!prompt.trim() || Boolean(urlError)}
          submitLabel={loading ? 'Rendering' : 'Generate'}
          submitIcon={<Film size={16} />}
          chips={
            <>
              <ChipGroup
                label="Length"
                options={DURATION_OPTIONS}
                value={duration}
                onChange={(v) => update({ videoDuration: v })}
              />
              <StaticChip>1280 × 720</StaticChip>
            </>
          }
          extras={
            <ExtraField
              label="Start frame"
              type="url"
              value={imageUrl}
              onChange={setImageUrl}
              placeholder="Optional image URL, https://example.com/frame.jpg"
              error={urlError}
              maxLength={2048}
            />
          }
        />
      }
    />
  );
}
