import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

export type ImageModel = 'flux' | 'sdxl';
export type ImageSize = '512' | '768' | '1024';
export type VideoDuration = '5' | '10';

export interface AppSettings {
  chatModel: string;
  temperature: number;
  systemPrompt: string;
  imageModel: ImageModel;
  imageSize: ImageSize;
  imageNegativePrompt: string;
  videoDuration: VideoDuration;
}

export const defaultSettings: AppSettings = {
  chatModel: '',
  temperature: 0.7,
  systemPrompt: '',
  imageModel: 'flux',
  imageSize: '1024',
  imageNegativePrompt: '',
  videoDuration: '5',
};

const STORAGE_KEY = 'gearone_settings';

const pick = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T =>
  allowed.includes(value as T) ? (value as T) : fallback;

const text = (value: unknown, max: number, fallback: string): string =>
  typeof value === 'string' ? value.slice(0, max) : fallback;

/** Everything read from storage is untrusted: validate against allowlists and clamp ranges. */
function sanitize(raw: unknown): AppSettings {
  const src = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const temperature = typeof src.temperature === 'number' && Number.isFinite(src.temperature)
    ? Math.min(2, Math.max(0, src.temperature))
    : defaultSettings.temperature;

  return {
    chatModel: text(src.chatModel, 200, defaultSettings.chatModel),
    temperature,
    systemPrompt: text(src.systemPrompt, 4000, defaultSettings.systemPrompt),
    imageModel: pick(src.imageModel, ['flux', 'sdxl'] as const, defaultSettings.imageModel),
    imageSize: pick(src.imageSize, ['512', '768', '1024'] as const, defaultSettings.imageSize),
    imageNegativePrompt: text(src.imageNegativePrompt, 1000, defaultSettings.imageNegativePrompt),
    videoDuration: pick(src.videoDuration, ['5', '10'] as const, defaultSettings.videoDuration),
  };
}

function load(): AppSettings {
  try {
    return sanitize(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}'));
  } catch {
    return defaultSettings;
  }
}

interface SettingsContextType {
  settings: AppSettings;
  update: (patch: Partial<AppSettings>) => void;
  reset: () => void;
}

const SettingsContext = createContext<SettingsContextType>({
  settings: defaultSettings,
  update: () => {},
  reset: () => {},
});

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(load);

  const persist = (next: AppSettings) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage unavailable (private mode / quota): settings still apply for this session.
    }
  };

  const update = useCallback((patch: Partial<AppSettings>) => {
    setSettings((current) => {
      const next = sanitize({ ...current, ...patch });
      persist(next);
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    persist(defaultSettings);
    setSettings(defaultSettings);
  }, []);

  const value = useMemo(() => ({ settings, update, reset }), [settings, update, reset]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export const useSettings = () => useContext(SettingsContext);
