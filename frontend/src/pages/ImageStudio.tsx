import React, { useMemo, useState } from 'react';
import { ImagePlus, WandSparkles, Ban } from 'lucide-react';
import { api } from '../api';
import { useSettings, type ImageModel, type ImageSize } from '../settings';
import {
  ChipGroup,
  Composer,
  ExtraField,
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
  { label: 'Cyber helmet', text: 'A futuristic cybernetic helmet with luminous cyan neon circuits, 8k resolution, cinematic lighting' },
  { label: 'Misty forest', text: 'A misty ancient forest at sunrise, volumetric light rays, ultra detailed, photorealistic' },
  { label: 'Studio product', text: 'Minimal studio product shot of a matte black wireless speaker, soft shadows, shallow depth of field' },
  { label: 'Isometric city', text: 'Isometric miniature city at night, glowing windows, tilt-shift, soft pastel neon palette' },
];

const MODEL_OPTIONS: { value: ImageModel; label: string }[] = [
  { value: 'flux', label: 'Quality' },
  { value: 'sdxl', label: 'Standard' },
];

const SIZE_OPTIONS: { value: ImageSize; label: string }[] = [
  { value: '512', label: '512' },
  { value: '768', label: '768' },
  { value: '1024', label: '1024' },
];

export default function ImageStudio() {
  const { settings, update } = useSettings();
  const { imageModel: model, imageSize: size, imageNegativePrompt: negativePrompt } = settings;

  const [prompt, setPrompt] = useState('');
  const [showNegative, setShowNegative] = useState(negativePrompt.length > 0);
  const [selected, setSelected] = useState<MediaItem | null>(null);

  const { job, loading, error, start } = useGenerationJob();
  const history = useRecentMedia('image');

  const current = useMemo(() => jobToMedia(job, 'image'), [job]);
  const shown = selected ?? current;
  const failed = !selected && (job?.status === 'FAILED' || Boolean(error));
  const status = selected ? 'COMPLETED' : job?.status ?? (error ? 'FAILED' : null);

  function generate() {
    const text = prompt.trim();
    if (!text || loading) return;
    setSelected(null);
    const dimension = Number(size);
    void start(
      () =>
        api.createImage({
          model,
          prompt: text,
          negative_prompt: negativePrompt.trim(),
          width: dimension,
          height: dimension,
          seed: -1,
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
            icon={<ImagePlus size={28} />}
            title="What will you create?"
            description="Describe an image and render it on your own hardware. Pick a model and size right in the prompt box."
            carousel={history.items.slice(0, 5).map((item) => ({
              label: `Recent image ${formatTimestamp(item.createdAt)}`,
              mediaUrl: item.url,
              kind: 'image',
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
            <img
              src={shown.url}
              alt="Generated result"
              className="max-h-full max-w-full rounded-2xl object-contain"
              style={{ boxShadow: '0 24px 60px rgba(0,0,0,0.55)' }}
            />
          ) : failed ? (
            <StageError
              title="Generation failed"
              message={job?.error || error || 'Something went wrong while rendering the image.'}
            />
          ) : (
            <StageLoading
              ratio="1 / 1"
              title="Rendering image"
              description="The local GPU worker is processing your prompt."
            />
          )}
        </Stage>
      }
      composer={
        <Composer
          label="Image prompt"
          value={prompt}
          onChange={setPrompt}
          onSubmit={generate}
          placeholder="Describe the subject, style, lighting and camera angle..."
          loading={loading}
          disabled={!prompt.trim()}
          submitLabel={loading ? 'Generating' : 'Generate'}
          submitIcon={<WandSparkles size={16} />}
          chips={
            <>
              <ChipGroup label="Model" options={MODEL_OPTIONS} value={model} onChange={(v) => update({ imageModel: v })} />
              <ChipGroup label="Size" options={SIZE_OPTIONS} value={size} onChange={(v) => update({ imageSize: v })} />
              <ToggleChip active={showNegative} onClick={() => setShowNegative((v) => !v)} icon={<Ban size={13} />}>
                Negative prompt
              </ToggleChip>
            </>
          }
          extras={
            showNegative && (
              <ExtraField
                label="Avoid"
                value={negativePrompt}
                onChange={(v) => update({ imageNegativePrompt: v })}
                placeholder="blurry, low quality, watermark..."
                maxLength={1000}
              />
            )
          }
        />
      }
    />
  );
}
