import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../../../api';
import { useSettings, type VideoDuration } from '../../../settings';
import {
  jobToMedia,
  useGenerationJob,
  useRecentMedia,
  type MediaItem,
} from '../../../components/studio';

export type AspectRatio = '16:9' | '9:16' | '1:1' | '4:3' | '3:4';
export type ResolutionTier = '480p' | '720p';

export const ASPECT_RATIOS: { value: AspectRatio; label: string; iconW: number; iconH: number }[] = [
  { value: '16:9', label: '16:9', iconW: 16, iconH: 10 },
  { value: '9:16', label: '9:16', iconW: 10, iconH: 16 },
  { value: '1:1', label: '1:1', iconW: 13, iconH: 13 },
  { value: '4:3', label: '4:3', iconW: 15, iconH: 11 },
  { value: '3:4', label: '3:4', iconW: 11, iconH: 15 },
];

const RESOLUTION_DIMENSIONS: Record<AspectRatio, Record<ResolutionTier, { width: number; height: number }>> = {
  '16:9': { '480p': { width: 864, height: 480 }, '720p': { width: 1280, height: 720 } },
  '9:16': { '480p': { width: 480, height: 864 }, '720p': { width: 720, height: 1280 } },
  '1:1': { '480p': { width: 640, height: 640 }, '720p': { width: 960, height: 960 } },
  '4:3': { '480p': { width: 640, height: 480 }, '720p': { width: 960, height: 720 } },
  '3:4': { '480p': { width: 480, height: 640 }, '720p': { width: 720, height: 960 } },
};

export function useVideoStudio() {
  const { settings, update } = useSettings();
  const duration = settings.videoDuration;
  const location = useLocation();

  const [prompt, setPrompt] = useState('');

  useEffect(() => {
    const incoming = (location.state as { prompt?: string } | null)?.prompt;
    if (typeof incoming === 'string' && incoming.trim()) {
      setPrompt(incoming);
    }
  }, [location.state]);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [resolution, setResolution] = useState<ResolutionTier>('480p');
  const [turbo, setTurbo] = useState(true);
  const [showSeed, setShowSeed] = useState(false);
  const [seed, setSeed] = useState('');
  const [selected, setSelected] = useState<MediaItem | null>(null);
  const [refFile, setRefFile] = useState<File | null>(null);
  const [refPreview, setRefPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { job, loading, error, start } = useGenerationJob('video');
  const history = useRecentMedia('video');

  const current = useMemo(() => jobToMedia(job, 'video'), [job]);
  const shown = selected ?? current;
  const failed = !selected && (job?.status === 'FAILED' || Boolean(error));
  const status = selected ? 'COMPLETED' : job?.status ?? (error ? 'FAILED' : null);
  const activeRatio = ASPECT_RATIOS.find((r) => r.value === aspectRatio) ?? ASPECT_RATIOS[0];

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
    const text = prompt.trim();
    if (!text || loading) return;
    setSelected(null);
    const dims = RESOLUTION_DIMENSIONS[aspectRatio][resolution];
    const parsedSeed = seed.trim() !== '' && Number.isFinite(Number(seed)) ? Math.trunc(Number(seed)) : -1;
    const steps = turbo ? 8 : 20;

    if (refFile) {
      const formData = new FormData();
      formData.append('image', refFile);
      formData.append('prompt', text);
      formData.append('duration', duration);
      formData.append('width', String(dims.width));
      formData.append('height', String(dims.height));
      formData.append('seed', String(parsedSeed));
      formData.append('steps', String(steps));
      void start(() => api.createVideoFromReference(formData), history.add);
      return;
    }
    void start(
      () =>
        api.createVideo({
          model: 'default',
          prompt: text,
          duration: Number(duration),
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
    resolution,
    setResolution,
    duration,
    setDuration: (v: VideoDuration) => update({ videoDuration: v }),
    turbo,
    setTurbo,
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
