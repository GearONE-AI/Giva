import React, { FormEvent, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';
import { useTheme } from '../../../theme';
import { IconButton } from '../../../components/common/Button';
import { Select } from '../../../components/common/Input';

export interface ModelOption {
  value: string;
  label: string;
}

interface ChatComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (event: FormEvent) => void;
  placeholder: string;
  disabled: boolean;
  canSend: boolean;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
  modelOptions: ModelOption[];
  selectedModel: string;
  onModelChange: (value: string) => void;
}

export const ChatComposer: React.FC<ChatComposerProps> = ({
  value,
  onChange,
  onSubmit,
  placeholder,
  disabled,
  canSend,
  inputRef,
  modelOptions,
  selectedModel,
  onModelChange,
}) => {
  const { colors, mode } = useTheme();
  const isDark = mode === 'dark';

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value, inputRef]);

  return (
    <form
      onSubmit={onSubmit}
      className="w-full flex items-end gap-2 pl-5 pr-2.5 py-2.5 rounded-[26px] focus-within:ring-2 transition-shadow"
      style={{
        ['--tw-ring-color' as string]: `${colors.accent}66`,
        backgroundColor: colors.panel,
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        boxShadow: isDark
          ? '0 14px 40px rgba(0,0,0,0.40), inset 0 1px 0 rgba(255,255,255,0.06)'
          : '0 10px 30px rgba(15,23,42,0.08)',
      }}
    >
      <textarea
        ref={inputRef}
        rows={1}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            e.currentTarget.form?.requestSubmit();
          }
        }}
        placeholder={placeholder}
        aria-label="Message"
        disabled={disabled}
        maxLength={4000}
        className="flex-1 bg-transparent border-0 outline-none resize-none text-[15px] leading-relaxed py-2 max-h-44 placeholder:text-slate-500"
        style={{ color: colors.text }}
      />
      {modelOptions.length > 0 && (
        <div className="shrink-0 w-[160px] sm:w-[180px]">
          <Select
            value={selectedModel}
            onChange={(e) => onModelChange(e.target.value)}
            aria-label="Response style"
            title="Response style"
            className="text-xs py-2 rounded-full"
          >
            {modelOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        </div>
      )}
      <IconButton
        type="submit"
        disabled={!canSend}
        aria-label="Send message"
        variant={canSend ? 'primary' : 'default'}
        size="md"
        className="w-10 h-10 rounded-full shrink-0"
      >
        <ArrowUp size={18} strokeWidth={2.5} />
      </IconButton>
    </form>
  );
};
