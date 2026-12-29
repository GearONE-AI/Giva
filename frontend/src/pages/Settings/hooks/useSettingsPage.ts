import { useEffect, useRef, useState } from 'react';
import { api } from '../../../api';
import { useSettings } from '../../../settings';
import { buildModelOptions } from '../../../utils/modelLabels';

export function useSettingsPage() {
  const { settings, update, reset } = useSettings();
  const [chatModels, setChatModels] = useState<string[]>([]);
  const [modelsLoading, setModelsLoading] = useState(true);
  const [modelsError, setModelsError] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const savedTimer = useRef<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    setModelsLoading(true);
    setModelsError(false);
    api
      .models()
      .then(({ data }) => {
        if (cancelled) return;
        setChatModels(data.filter((item) => item.engine === 'ollama').map((item) => item.name));
      })
      .catch(() => {
        if (!cancelled) setModelsError(true);
      })
      .finally(() => {
        if (!cancelled) setModelsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (savedTimer.current !== null) window.clearTimeout(savedTimer.current);
    };
  }, []);

  const flashSaved = () => {
    setSavedAt(Date.now());
    if (savedTimer.current !== null) window.clearTimeout(savedTimer.current);
    savedTimer.current = window.setTimeout(() => setSavedAt(null), 2000);
  };

  const handleUpdate = (patch: Parameters<typeof update>[0]) => {
    update(patch);
    flashSaved();
  };

  const handleReset = () => {
    reset();
    setConfirmReset(false);
    flashSaved();
  };

  const modelOptions = buildModelOptions(
    settings.chatModel && !chatModels.includes(settings.chatModel)
      ? [settings.chatModel, ...chatModels]
      : chatModels,
  );

  return {
    settings,
    chatModels,
    modelOptions,
    modelsLoading,
    modelsError,
    savedAt,
    confirmReset,
    setConfirmReset,
    handleUpdate,
    handleReset,
  };
}
