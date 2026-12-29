import { useCallback, useEffect, useState } from 'react';
import { api, type Model } from '../../../api';

/** Backend engines are never shown by name; they are presented as platform capabilities. */
export const engineLabel = (engine: string) =>
  engine === 'ollama' ? 'Language' : engine === 'comfyui' ? 'Media' : 'Platform';

export function useModels() {
  const [models, setModels] = useState<Model[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    api
      .models()
      .then((response) => setModels(response.data))
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { models, loading, load };
}
