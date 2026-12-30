import React from 'react';
import {
  AlertTriangle,
  Check,
  Image as ImageIcon,
  MessageSquare,
  RotateCcw,
  ShieldCheck,
  Trash2,
  UserX,
  Video,
} from 'lucide-react';
import { useTheme } from '../../theme';
import type { ImageModel, ImageSize, VideoDuration } from '../../settings';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { RangeSlider, Select, Textarea } from '../../components/common/Input';
import { ConfirmDialog } from '../../components/common/Modal';
import { useSettingsPage } from './hooks/useSettingsPage';
import { SettingsSection } from './components/SettingsSection';

export default function SettingsPage() {
  const { colors } = useTheme();
  const s = useSettingsPage();

  const modelBadge = s.modelsLoading ? (
    <Badge variant="neutral" size="sm">Loading</Badge>
  ) : s.modelsError ? (
    <Badge variant="danger" size="sm">Offline</Badge>
  ) : (
    <Badge variant="success" size="sm">{s.chatModels.length} ready</Badge>
  );

  return (
    <div className="w-full space-y-6">
      <div className="flex items-center justify-end gap-3">
        <span
          className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full transition-opacity"
          style={{
            backgroundColor: s.savedAt ? colors.successSoft : colors.secondarySoft,
            color: s.savedAt ? colors.success : colors.textMuted,
            border: `1px solid ${colors.borderLight}`,
          }}
        >
          {s.savedAt ? <Check size={12} /> : <ShieldCheck size={12} />}
          {s.savedAt ? 'Saved' : 'Auto-saved'}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => s.setConfirmReset(true)}
          leftIcon={<RotateCcw size={14} />}
        >
          Reset defaults
        </Button>
      </div>

      <div className="space-y-4">
        <SettingsSection
          icon={<MessageSquare size={16} />}
          title="AI Chat"
          description="Default model, creativity, and system instructions applied to new conversations."
          badge={modelBadge}
        >
          <Select
            label="LLM Model"
            hint={
              s.modelsError
                ? 'Model registry is currently unreachable. Previously saved selection is preserved.'
                : `${s.chatModels.length} Ollama model${s.chatModels.length === 1 ? '' : 's'} available on this node.`
            }
            value={s.settings.chatModel}
            onChange={(e) => s.handleUpdate({ chatModel: e.target.value })}
          >
            <option value="">Auto (first available)</option>
            {s.modelOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </Select>

          <div className="space-y-1.5">
            <RangeSlider
              label="Temperature"
              min={0}
              max={2}
              step={0.1}
              value={s.settings.temperature}
              valueDisplay={s.settings.temperature.toFixed(1)}
              onChange={(e) => s.handleUpdate({ temperature: Number(e.target.value) })}
              hint="Controls response randomness."
            />
            <div className="flex items-center justify-between text-[10px] font-medium px-0.5" style={{ color: colors.textMuted }}>
              <span>0.0 Precise</span>
              <span>0.7 Balanced</span>
              <span>2.0 Creative</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <Textarea
              label="System Prompt"
              rows={4}
              maxLength={4000}
              value={s.settings.systemPrompt}
              onChange={(e) => s.handleUpdate({ systemPrompt: e.target.value })}
              placeholder="You are a helpful AI assistant specialized in engineering and reasoning..."
              hint="Guides tone, formatting, and behaviour for new chats."
            />
            <p className="text-[10px] text-right tabular-nums" style={{ color: colors.textMuted }}>
              {s.settings.systemPrompt.length} / 4000
            </p>
          </div>
        </SettingsSection>

        <SettingsSection
          icon={<ImageIcon size={16} />}
          title="Image Generation"
          description="Default quality tier, output dimensions, and exclusions used in Image Studio."
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Image Model"
              value={s.settings.imageModel}
              onChange={(e) => s.handleUpdate({ imageModel: e.target.value as ImageModel })}
            >
              <option value="flux">Flux (Quality)</option>
              <option value="sdxl">SDXL (Standard)</option>
            </Select>
            <Select
              label="Resolution"
              value={s.settings.imageSize}
              onChange={(e) => s.handleUpdate({ imageSize: e.target.value as ImageSize })}
            >
              <option value="1024">1024 × 1024 (1:1)</option>
              <option value="768">768 × 768 (1:1)</option>
              <option value="512">512 × 512 (Fast)</option>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Textarea
              label="Negative Prompt"
              rows={2}
              maxLength={1000}
              value={s.settings.imageNegativePrompt}
              onChange={(e) => s.handleUpdate({ imageNegativePrompt: e.target.value })}
              placeholder="blurry, low quality, distorted, extra limbs, artifacts"
              hint="Unwanted traits excluded from every generated image."
            />
            <p className="text-[10px] text-right tabular-nums" style={{ color: colors.textMuted }}>
              {s.settings.imageNegativePrompt.length} / 1000
            </p>
          </div>
        </SettingsSection>

        <SettingsSection
          icon={<Video size={16} />}
          title="Video Generation"
          description="Default clip duration and output resolution used in Video Studio."
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Duration"
              value={s.settings.videoDuration}
              onChange={(e) => s.handleUpdate({ videoDuration: e.target.value as VideoDuration })}
            >
              <option value="5">5 Seconds</option>
              <option value="10">10 Seconds</option>
            </Select>
            <Select
              label="Resolution"
              value="1280x720"
              disabled
              onChange={() => undefined}
              hint="Fixed by the active video workflow."
            >
              <option value="1280x720">1280 × 720 (16:9)</option>
            </Select>
          </div>
        </SettingsSection>

        <SettingsSection
          icon={<AlertTriangle size={16} />}
          title="Data & Account"
          description="Manage your generated assets or permanently remove your account."
          badge={<Badge variant="danger" size="sm">Danger zone</Badge>}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-1">
            <div>
              <p className="text-sm font-medium" style={{ color: colors.text }}>
                Clear all assets
              </p>
              <p className="text-xs" style={{ color: colors.textMuted }}>
                Permanently deletes all your generated images, videos, and job history.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="shrink-0 whitespace-nowrap"
              leftIcon={<Trash2 size={14} />}
              onClick={() => {
                s.setClearAssetsError(null);
                s.setConfirmClearAssets(true);
              }}
            >
              Clear all assets
            </Button>
          </div>

          <div
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4"
            style={{ borderTop: `1px solid ${colors.borderLight}` }}
          >
            <div>
              <p className="text-sm font-medium" style={{ color: colors.text }}>
                Delete account
              </p>
              <p className="text-xs" style={{ color: colors.textMuted }}>
                Permanently deletes your account and all associated data. This cannot be undone.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="shrink-0 whitespace-nowrap"
              leftIcon={<UserX size={14} />}
              onClick={() => {
                s.setDeleteAccountError(null);
                s.setConfirmDeleteAccount(true);
              }}
            >
              Delete account
            </Button>
          </div>
        </SettingsSection>
      </div>

      <p className="text-[11px] pt-2" style={{ color: colors.textMuted }}>
        Changes are saved automatically in local storage on this device.
      </p>

      <ConfirmDialog
        isOpen={s.confirmReset}
        onClose={() => s.setConfirmReset(false)}
        onConfirm={s.handleReset}
        title="Reset all settings?"
        description="This will restore default values for AI Chat, Image Generation, and Video Generation on this device."
        confirmLabel="Reset defaults"
        cancelLabel="Cancel"
        variant="danger"
      />

      <ConfirmDialog
        isOpen={s.confirmClearAssets}
        onClose={() => !s.clearingAssets && s.setConfirmClearAssets(false)}
        onConfirm={s.handleClearAssets}
        title="Clear all assets?"
        description="This will permanently delete every generated image, video, and job record for your account. This action cannot be undone."
        confirmLabel="Clear all assets"
        cancelLabel="Cancel"
        variant="danger"
        loading={s.clearingAssets}
        error={s.clearAssetsError}
      />

      <ConfirmDialog
        isOpen={s.confirmDeleteAccount}
        onClose={() => !s.deletingAccount && s.setConfirmDeleteAccount(false)}
        onConfirm={s.handleDeleteAccount}
        title="Delete your account?"
        description="Your profile, settings, API keys, conversations, and assets will be permanently deleted. This action cannot be undone."
        confirmLabel="Delete account"
        cancelLabel="Cancel"
        variant="danger"
        loading={s.deletingAccount}
        error={s.deleteAccountError}
      />
    </div>
  );
}
