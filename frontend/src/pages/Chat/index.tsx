import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, MessageSquare, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useTheme } from '../../theme';
import { BRAND } from '../../brand';
import { ChatMessageItem } from '../../components/chat/ChatMessageItem';
import { IconButton } from '../../components/common/Button';
import { IdeaCards, StudioHero } from '../../components/studio';
import { useChat } from './hooks/useChat';
import { ChatComposer } from './components/ChatComposer';

const IDEAS = [
  { label: 'How GPU inference works', text: 'Explain how local GPU inference works, in plain language.' },
  { label: 'Throttle function', text: 'Write a concise TypeScript function to throttle API requests.' },
  { label: 'Agent architecture', text: 'Draft a system architecture for high-throughput AI agents.' },
  { label: 'Review my code', text: 'Review the following code for bugs and suggest improvements:\n\n' },
];

export default function ChatPage() {
  const { colors } = useTheme();
  const chat = useChat();

  const placeholder = chat.model ? `Message ${BRAND.name} AI…` : 'No model available';
  const empty = chat.messages.length === 0;

  const errorBox = chat.error ? (
    <div
      role="alert"
      className="p-3.5 flex items-center gap-2.5 text-xs font-medium rounded-2xl"
      style={{ backgroundColor: colors.dangerSoft, color: colors.danger }}
    >
      <AlertCircle size={16} className="shrink-0" />
      <span>{chat.error}</span>
    </div>
  ) : null;

  const composer = (
    <ChatComposer
      value={chat.input}
      onChange={chat.setInput}
      onSubmit={chat.submit}
      placeholder={placeholder}
      disabled={chat.loading || !chat.model}
      canSend={chat.canSend}
      inputRef={chat.inputRef}
      modelOptions={chat.modelOptions}
      selectedModel={chat.model}
      onModelChange={chat.onModelChange}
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
            carousel={IDEAS.map((idea) => ({ label: idea.label, text: idea.text }))}
            onCarouselSelect={(index) => {
              chat.setInput(IDEAS[index].text);
              chat.inputRef.current?.focus();
            }}
          />
          {errorBox}
          {composer}
          <IdeaCards
            ideas={IDEAS}
            onPick={(text) => {
              chat.setInput(text);
              chat.inputRef.current?.focus();
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-150px)] min-h-[560px] max-w-4xl mx-auto flex flex-col">
      <div className="flex items-center justify-between gap-3 pb-2">
        <span className="flex items-center gap-2 min-w-0 text-xs font-medium" style={{ color: colors.textMuted }}>
          <span
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{ backgroundColor: chat.model ? colors.success : colors.danger }}
          />
          <span className="truncate">{chat.model ? chat.selectedModelLabel : 'No model available'}</span>
          <span aria-hidden>·</span>
          <span className="shrink-0">Temp {chat.temperature.toFixed(1)}</span>
        </span>
        <div className="flex items-center gap-1.5 shrink-0">
          <IconButton
            size="sm"
            variant="ghost"
            onClick={chat.reset}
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

      <div ref={chat.chatStreamRef} className="flex-1 overflow-y-auto scroll-smooth">
        <div className="w-full px-1 sm:px-4 py-4 space-y-7">
          {chat.messages.map((msg, index) => (
            <ChatMessageItem
              key={index}
              message={msg}
              modelName={msg.role === 'assistant' ? chat.selectedModelLabel : undefined}
              isStreaming={chat.streaming && index === chat.messages.length - 1 && msg.role === 'assistant'}
            />
          ))}
          {errorBox}
        </div>
      </div>

      <div className="pt-3 pb-1 w-full">
        {composer}
        <p className="text-center text-[11px] mt-2" style={{ color: colors.textMuted }}>
          Enter to send · Shift+Enter for a new line
        </p>
      </div>
    </div>
  );
}
