import React, { useEffect, useState } from 'react';
import { MessageSquare, Image as ImageIcon, Video, RotateCcw } from 'lucide-react';
import { api } from '../api';
import { useTheme } from '../theme';
import { useSettings, type ImageModel, type ImageSize, type VideoDuration } from '../settings';
import { Select, Textarea, RangeSlider } from '../components/common/Input';
import { Button } from '../components/common/Button';

interface SectionProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}

const Section: React.FC<SectionProps> = ({ icon, title, description, children }) => {
  const { colors } = useTheme();
  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 py-7 border-t first:border-t-0">
      <div className="lg:col-span-4 flex items-start gap-3">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
          style={{ backgroundColor: colors.primarySoft, color: colors.text }}
        >
          {icon}
        </div>
        <div className="min-w-0">
          <h2 className="text-sm font-semibold tracking-tight" style={{ color: colors.text }}>
            {title}
          </h2>
          <p className="text-xs leading-relaxed mt-0.5" style={{ color: colors.textSecondary }}>
            {description}
          </p>
        </div>
      </div>
      <div className="lg:col-span-8 max-w-xl space-y-5">{children}</div>
    </section>
  );
};

export default function SettingsPage() {
  const { colors } = useTheme();
  const { settings, update, reset } = useSettings();
  const [chatModels, setChatModels] = useState<string[]>([]);
  const [modelsError, setModelsError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api.models()
      .then(({ data }) => {
        if (cancelled) return;
        setChatModels(data.filter((item) => item.engine === 'ollama').map((item) => item.name));
      })
      .catch(() => {
        if (!cancelled) setModelsError(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Keep a previously saved model selectable even if the registry is unreachable.
  const modelOptions =
    settings.chatModel && !chatModels.includes(settings.chatModel)
      ? [settings.chatModel, ...chatModels]
      : chatModels;

  return (
    <div className="w-full">
      <div className="flex items-start justify-between gap-4 pb-5 border-b">
        <div>
          <h2 className="text-lg font-bold tracking-tight" style={{ color: colors.text }}>
            Settings
          </h2>
          <p className="text-xs mt-1" style={{ color: colors.textSecondary }}>
            Defaults for chat, image and video generation. Saved on this device.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={reset} leftIcon={<RotateCcw size={14} />}>
          Reset
        </Button>
      </div>

      <Section
        icon={<MessageSquare size={16} />}
        title="AI Chat"
        description="Model and behaviour used for every new conversation."
      >
        <Select
          label="LLM Model"
          hint={modelsError ? 'Registry unreachable' : `${chatModels.length} loaded`}
          value={settings.chatModel}
          onChange={(e) => update({ chatModel: e.target.value })}
        >
          <option value="">Auto (first available)</option>
          {modelOptions.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </Select>

        <RangeSlider
          label="Temperature"
          min={0}
          max={2}
          step={0.1}
          value={settings.temperature}
          valueDisplay={settings.temperature.toFixed(1)}
          onChange={(e) => update({ temperature: Number(e.target.value) })}
          hint="Controls randomness: 0 is deterministic, 1+ is creative."
        />

        <Textarea
          label="System Prompt"
          rows={4}
          maxLength={4000}
          value={settings.systemPrompt}
          onChange={(e) => update({ systemPrompt: e.target.value })}
          placeholder="You are a helpful AI assistant specialized in engineering and reasoning..."
          hint="Instructions that guide model tone & behaviour."
        />
      </Section>

      <Section
        icon={<ImageIcon size={16} />}
        title="Image Generation"
        description="Defaults applied in Image Studio."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Image Model"
            value={settings.imageModel}
            onChange={(e) => update({ imageModel: e.target.value as ImageModel })}
          >
            <option value="flux">Quality</option>
            <option value="sdxl">Standard</option>
          </Select>
          <Select
            label="Resolution"
            value={settings.imageSize}
            onChange={(e) => update({ imageSize: e.target.value as ImageSize })}
          >
            <option value="1024">1024 × 1024 (1:1)</option>
            <option value="768">768 × 768 (1:1)</option>
            <option value="512">512 × 512 (Fast)</option>
          </Select>
        </div>
        <Textarea
          label="Negative Prompt"
          rows={2}
          maxLength={1000}
          value={settings.imageNegativePrompt}
          onChange={(e) => update({ imageNegativePrompt: e.target.value })}
          placeholder="blurry, low quality, distorted, extra limbs, artifacts"
          hint="Features to exclude from every synthesis."
        />
      </Section>

      <Section
        icon={<Video size={16} />}
        title="Video Generation"
        description="Defaults applied in Video Studio."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Duration"
            value={settings.videoDuration}
            onChange={(e) => update({ videoDuration: e.target.value as VideoDuration })}
          >
            <option value="5">5 Seconds</option>
            <option value="10">10 Seconds</option>
          </Select>
          <Select label="Resolution" value="1280x720" disabled onChange={() => undefined}>
            <option value="1280x720">1280 × 720 (16:9)</option>
          </Select>
        </div>
      </Section>
    </div>
  );
}
