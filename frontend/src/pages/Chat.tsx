import React, { FormEvent, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, AlertCircle, MessageSquare, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { api } from '../api';
import { useTheme } from '../theme';
import { BRAND } from '../brand';
import { ChatMessage, ChatMessageItem } from '../components/chat/ChatMessageItem';
import { useSettings } from '../settings';
import { IconButton } from '../components/common/Button';
import { IdeaCards, StudioHero } from '../components/studio';

const IDEAS = [
  { label: 'How GPU inference works', text: 'Explain how local GPU inference works, in plain language.' },
  { label: 'Throttle function', text: 'Write a concise TypeScript function to throttle API requests.' },
  { label: 'Agent architecture', text: 'Draft a system architecture for high-throughput AI agents.' },
  { label: 'Review my code', text: 'Review the following code for bugs and suggest improvements:\n\n' },
];

interface ChatComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (event: FormEvent) => void;
  placeholder: string;
  disabled: boolean;
  canSend: boolean;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
}

const ChatComposer: React.FC<ChatComposerProps> = ({
  value,
  onChange,
  onSubmit,
  placeholder,
  disabled,
  canSend,
  inputRef,
}) => {
  const { colors, mode } = useTheme();
  const isDark = mode === 'dark';

  // Grow with content up to the max height set in CSS.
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

export default function ChatPage() {
  const { colors } = useTheme();
  const { settings } = useSettings();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [streaming, setStreaming] = useState(false);

  const chatStreamRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    api.models()
      .then(({ data }) => {
        const names = data.filter((item) => item.engine === 'ollama').map((item) => item.name);
        setAvailableModels(names);
      })
      .catch((reason) => {
        setError(reason instanceof Error ? reason.message : 'Unable to load models');
      });
  }, []);

  // Configuration lives in Settings; fall back to the first loaded model when none is chosen.
  const model = settings.chatModel || availableModels[0] || '';
  const { temperature, systemPrompt } = settings;

  useEffect(() => {
    const stream = chatStreamRef.current;
    if (stream) {
      stream.scrollTop = stream.scrollHeight;
    }
  }, [messages, loading, streaming]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!input.trim() || loading || !model) return;

    const prompt = input.trim();
    setMessages((current) => [...current, { role: 'user', content: prompt }]);
    setInput('');
    setLoading(true);
    setStreaming(false);
    setError('');

    try {
      const requestMessages: ChatMessage[] = [];
      if (systemPrompt.trim()) {
        requestMessages.push({ role: 'system', content: systemPrompt.trim() });
      }
      requestMessages.push(...messages, { role: 'user', content: prompt });

      // Add empty assistant response to stream into
      setStreaming(true);
      setMessages((current) => [...current, { role: 'assistant', content: '' }]);

      let receivedContent = false;
      await api.streamChat(
        {
          model,
          messages: requestMessages,
          stream: true,
          temperature,
        },
        (chunk) => {
          receivedContent = true;
          setStreaming(true);
          setMessages((current) => {
            const updated = [...current];
            const last = updated.length - 1;
            if (updated[last]?.role === 'assistant') {
              updated[last] = {
                ...updated[last],
                content: updated[last].content + chunk,
              };
            }
            return updated;
          });
        }
      );

      setStreaming(false);
      if (!receivedContent) {
        setMessages((current) => {
          const updated = [...current];
          const last = updated.length - 1;
          if (updated[last]?.role === 'assistant' && !updated[last].content) {
            updated[last] = { ...updated[last], content: 'No response returned from model.' };
          }
          return updated;
        });
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Chat request failed');
      // Drop the empty assistant placeholder so a failed request leaves no blank bubble.
      setMessages((current) => {
        const last = current[current.length - 1];
        return last?.role === 'assistant' && !last.content ? current.slice(0, -1) : current;
      });
    } finally {
      setStreaming(false);
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  const canSend = !!input.trim() && !loading && !!model;
  const placeholder = model ? `Message ${BRAND.name} AI…` : 'No model available';
  const empty = messages.length === 0;

  const errorBox = error ? (
    <div
      role="alert"
      className="p-3.5 flex items-center gap-2.5 text-xs font-medium rounded-2xl"
      style={{ backgroundColor: colors.dangerSoft, color: colors.danger }}
    >
      <AlertCircle size={16} className="shrink-0" />
      <span>{error}</span>
    </div>
  ) : null;

  const composer = (
    <ChatComposer
      value={input}
      onChange={setInput}
      onSubmit={submit}
      placeholder={placeholder}
      disabled={loading || !model}
      canSend={canSend}
      inputRef={inputRef}
    />
  );

  if (empty) {
    return (
      <div className="h-[calc(100vh-150px)] min-h-[560px] overflow-y-auto no-scrollbar">
        <div className="relative z-20 w-full max-w-4xl mx-auto flex flex-col gap-6 pt-4 sm:pt-8 pb-6 animate-in fade-in duration-300">
          <StudioHero
            icon={<MessageSquare size={28} />}
            title="How can I help today?"
            description="Fast, private conversation running on your own hardware."
            carousel={IDEAS.map((idea) => ({
              label: idea.label,
              text: idea.text,
            }))}
            onCarouselSelect={(index) => {
              setInput(IDEAS[index].text);
              inputRef.current?.focus();
            }}
          />
          {errorBox}
          {composer}
          <IdeaCards
            ideas={IDEAS}
            onPick={(text) => {
              setInput(text);
              inputRef.current?.focus();
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-150px)] min-h-[560px] max-w-4xl mx-auto flex flex-col">
      {/* Slim conversation bar */}
      <div className="flex items-center justify-between gap-3 pb-2">
        <span className="flex items-center gap-2 min-w-0 text-xs font-medium" style={{ color: colors.textMuted }}>
          <span
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{ backgroundColor: model ? colors.success : colors.danger }}
          />
          <span className="truncate">{model || 'No model available'}</span>
          <span aria-hidden>·</span>
          <span className="shrink-0">Temp {temperature.toFixed(1)}</span>
        </span>
        <div className="flex items-center gap-1.5 shrink-0">
          <IconButton
            size="sm"
            variant="ghost"
            onClick={() => {
              setMessages([]);
              setError('');
            }}
            aria-label="New conversation"
            title="New conversation"
          >
            <RotateCcw size={15} />
          </IconButton>
          <Link
            to="/settings"
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-white/10"
            style={{ color: colors.textSecondary }}
            aria-label="Chat settings"
            title="Chat settings"
          >
            <SlidersHorizontal size={16} />
          </Link>
        </div>
      </div>

      {/* Stream */}
      <div ref={chatStreamRef} className="flex-1 overflow-y-auto scroll-smooth">
        <div className="w-full px-1 sm:px-4 py-4 space-y-7">
          {messages.map((msg, index) => (
            <ChatMessageItem
              key={index}
              message={msg}
              modelName={msg.role === 'assistant' ? model : undefined}
              isStreaming={streaming && index === messages.length - 1 && msg.role === 'assistant'}
            />
          ))}
          {errorBox}
        </div>
      </div>

      {/* Composer dock */}
      <div className="pt-3 pb-1 w-full">
        {composer}
        <p className="text-center text-[11px] mt-2" style={{ color: colors.textMuted }}>
          Enter to send · Shift+Enter for a new line
        </p>
      </div>
    </div>
  );
}
