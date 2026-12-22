import React, { useMemo, useRef, useState } from 'react';
import { ImagePlus, SlidersHorizontal, Upload, WandSparkles, X } from 'lucide-react';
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
  const [showOptions, setShowOptions] = useState(negativePrompt.length > 0);
  const [selected, setSelected] = useState<MediaItem | null>(null);
  const [refFile, setRefFile] = useState<File | null>(null);
  const [refPreview, setRefPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { job, loading, error, start } = useGenerationJob();
  const history = useRecentMedia('image');

  const current = useMemo(() => jobToMedia(job, 'image'), [job]);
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
    const dimension = Number(size);
    if (refFile) {
      const formData = new FormData();
      formData.append('image', refFile);
      formData.append('prompt', text);
      formData.append('width', String(dimension));
      formData.append('height', String(dimension));
      formData.append('seed', '-1');
      void start(() => api.editImage(formData), history.add);
      return;
    }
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
              description="GearONE local GPU worker is crafting your visual."
              job={job}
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
                label="Size"
                options={SIZE_OPTIONS}
                value={size}
                onChange={(v) => update({ imageSize: v })}
              />
              <ToggleChip
                active={showOptions || negativePrompt.length > 0}
                onClick={() => setShowOptions((v) => !v)}
                icon={<SlidersHorizontal size={13} />}
              >
                Options
              </ToggleChip>
            </>
          }
          extras={
            <>
              {refPreview && refFile && (
                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-2">
                  <img
                    src={refPreview}
                    alt="Reference preview"
                    className="h-12 w-12 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1 text-xs">
                    <div className="truncate font-medium text-white/90">{refFile.name}</div>
                    <div className="text-white/50">Reference image for editing</div>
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
              )}
              {showOptions && (
                <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Model quality
                    </span>
                    <ChipGroup
                      label="Model"
                      options={MODEL_OPTIONS}
                      value={model}
                      onChange={(v) => update({ imageModel: v })}
                    />
                  </div>
                  <ExtraField
                    label="Negative prompt"
                    value={negativePrompt}
                    onChange={(v) => update({ imageNegativePrompt: v })}
                    placeholder="blurry, low quality, watermark..."
                    maxLength={1000}
                  />
                </div>
              )}
            </>
          }
        />
      }
    />
  );
}
