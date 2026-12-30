import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../../../api';
import { useSettings, type ImageSize } from '../../../settings';
import {
  jobToMedia,
  useGenerationJob,
  useRecentMedia,
  type MediaItem,
} from '../../../components/studio';

export type AspectRatio = '16:9' | '9:16' | '1:1' | '4:3' | '3:4';

export const ASPECT_RATIOS: { value: AspectRatio; label: string; iconW: number; iconH: number }[] = [
  { value: '16:9', label: '16:9', iconW: 16, iconH: 10 },
  { value: '9:16', label: '9:16', iconW: 10, iconH: 16 },
  { value: '1:1', label: '1:1', iconW: 13, iconH: 13 },
  { value: '4:3', label: '4:3', iconW: 15, iconH: 11 },
  { value: '3:4', label: '3:4', iconW: 11, iconH: 15 },
];

const IMAGE_DIMENSIONS: Record<AspectRatio, Record<ImageSize, { width: number; height: number }>> = {
  '16:9': { '512': { width: 512, height: 288 }, '768': { width: 768, height: 432 }, '1024': { width: 1024, height: 576 } },
  '9:16': { '512': { width: 288, height: 512 }, '768': { width: 432, height: 768 }, '1024': { width: 576, height: 1024 } },
  '1:1': { '512': { width: 512, height: 512 }, '768': { width: 768, height: 768 }, '1024': { width: 1024, height: 1024 } },
  '4:3': { '512': { width: 512, height: 384 }, '768': { width: 768, height: 576 }, '1024': { width: 1024, height: 768 } },
  '3:4': { '512': { width: 384, height: 512 }, '768': { width: 576, height: 768 }, '1024': { width: 768, height: 1024 } },
};

export function useImageStudio() {
  const { settings, update } = useSettings();
  const { imageModel: model, imageSize: size, imageNegativePrompt: negativePrompt } = settings;
  const location = useLocation();

  const [prompt, setPrompt] = useState('');

  useEffect(() => {
    const incoming = (location.state as { prompt?: string } | null)?.prompt;
    if (typeof incoming === 'string' && incoming.trim()) {
      setPrompt(incoming);
    }
  }, [location.state]);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [turbo, setTurbo] = useState(true);
  const [enhance, setEnhance] = useState(false);
  const [showSeed, setShowSeed] = useState(false);
  const [seed, setSeed] = useState('');
  const [selected, setSelected] = useState<MediaItem | null>(null);
  const [refFile, setRefFile] = useState<File | null>(null);
  const [refPreview, setRefPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { job, loading, error, start } = useGenerationJob('image');
  const history = useRecentMedia('image');

  const current = useMemo(() => jobToMedia(job, 'image'), [job]);
  const shown = selected ?? current;
  const failed = !selected && (job?.status === 'FAILED' || Boolean(error));
  const status = selected ? 'COMPLETED' : job?.status ?? (error ? 'FAILED' : null);
  const activeRatio = ASPECT_RATIOS.find((r) => r.value === aspectRatio) ?? ASPECT_RATIOS[2];

  function setReferenceFile(file: File) {
    if (refPreview) URL.revokeObjectURL(refPreview);
    setRefFile(file);
    setRefPreview(URL.createObjectURL(file));
  }

  function handlePickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setReferenceFile(file);
    e.target.value = '';
  }

  function clearRefFile() {
    if (refPreview) URL.revokeObjectURL(refPreview);
    setRefFile(null);
    setRefPreview(null);
  }

  function generate() {
    const rawText = prompt.trim();
    if (!rawText || loading) return;
    setSelected(null);
    const text = enhance ? `${rawText}, ultra detailed, sharp focus, studio lighting` : rawText;
    const dims = IMAGE_DIMENSIONS[aspectRatio][size];
    const parsedSeed = seed.trim() !== '' && Number.isFinite(Number(seed)) ? Math.trunc(Number(seed)) : -1;
    const steps = turbo ? 4 : 12;

    if (refFile) {
      const formData = new FormData();
      formData.append('image', refFile);
      formData.append('prompt', text);
      formData.append('width', String(dims.width));
      formData.append('height', String(dims.height));
      formData.append('seed', String(parsedSeed));
      formData.append('steps', String(steps));
      void start(() => api.editImage(formData), history.add);
      return;
    }
    void start(
      () =>
        api.createImage({
          model,
          prompt: text,
          negative_prompt: negativePrompt.trim() || undefined,
          width: dims.width,
          height: dims.height,
          seed: parsedSeed,
          steps,
        }),
      history.add,
    );
  }

  return {
    prompt,
    setPrompt,
    aspectRatio,
    setAspectRatio,
    activeRatio,
    size,
    setSize: (v: ImageSize) => update({ imageSize: v }),
    turbo,
    setTurbo,
    enhance,
    setEnhance,
    showSeed,
    setShowSeed,
    seed,
    setSeed,
    selected,
    setSelected,
    refFile,
    refPreview,
    fileInputRef,
    setReferenceFile,
    handlePickFile,
    clearRefFile,
    job,
    loading,
    error,
    history,
    shown,
    failed,
    status,
    idle: !shown && !failed && !loading,
    generate,
  };
}
