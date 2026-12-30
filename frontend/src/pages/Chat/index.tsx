import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  History,
  MessageSquare,
  Plus,
  SlidersHorizontal,
} from 'lucide-react';
import { useTheme } from '../../theme';
import { BRAND } from '../../brand';
import { ChatMessageItem } from '../../components/chat/ChatMessageItem';
import { IdeaCards, StudioHero } from '../../components/studio';
import { useChat } from './hooks/useChat';
import { ChatComposer } from './components/ChatComposer';
import { ChatHistoryPanel } from './components/ChatHistoryPanel';

const IDEAS = [
  { label: 'How GPU inference works', text: 'Explain how local GPU inference works, in plain language.' },
  { label: 'Throttle function', text: 'Write a concise TypeScript function to throttle API requests.' },
  { label: 'Agent architecture', text: 'Draft a system architecture for high-throughput AI agents.' },
  { label: 'Review my code', text: 'Review the following code for bugs and suggest improvements:\n\n' },
];

export default function ChatPage() {
  const { colors } = useTheme();
  const chat = useChat();
  const [rightOpen, setRightOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const placeholder = chat.model ? `Message ${BRAND.name} AI…` : 'No model available';
  const empty = chat.messages.length === 0;

  const toolbar = (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={chat.reset}
        className="lg:hidden inline-flex items-center gap-1.5 px-3 h-8 rounded-full border text-xs font-medium transition-colors hover:bg-white/10"
        style={{
          backgroundColor: `${colors.accent}1a`,
          borderColor: `${colors.accent}4d`,
          color: colors.text,
        }}
        title="Start a new chat"
      >
        <Plus size={14} />
        <span>New</span>
      </button>
      <button
        type="button"
        onClick={() => setMobileDrawerOpen(true)}
        className="lg:hidden inline-flex items-center gap-1.5 px-3 h-8 rounded-full border text-xs font-medium transition-colors hover:bg-white/10"
        style={{ borderColor: colors.border, color: colors.textSecondary }}
        title="Open chat history"
      >
        <History size={14} />
        {chat.conversations.length > 0 && (
          <span className="text-[10px] font-semibold tabular-nums">{chat.conversations.length}</span>
        )}
      </button>

      {!rightOpen && (
        <>
          <button
            type="button"
            onClick={chat.reset}
            className="hidden lg:inline-flex items-center gap-1.5 px-3 h-8 rounded-full border text-xs font-medium transition-colors hover:bg-white/10"
            style={{
              backgroundColor: `${colors.accent}1a`,
              borderColor: `${colors.accent}4d`,
              color: colors.text,
            }}
            title="Start a new chat"
          >
            <Plus size={14} />
            <span>New chat</span>
          </button>
          <button
            type="button"
            onClick={() => setRightOpen(true)}
            aria-label="Show chat history"
            title="Show chat history"
            className="hidden lg:inline-flex items-center gap-1.5 px-3 h-8 rounded-full border text-xs font-medium transition-colors hover:bg-white/10"
            style={{
              backgroundColor: 'rgba(255,255,255,0.06)',
              borderColor: colors.border,
              color: colors.text,
            }}
          >
            <History size={14} />
            <span>History</span>
          </button>
        </>
      )}

      <Link
        to="/settings"
        className="w-8 h-8 rounded-full flex items-center justify-center transition-colors hover:bg-white/10"
        style={{ color: colors.textSecondary }}
        aria-label="Chat settings"
        title="Chat settings"
      >
        <SlidersHorizontal size={15} />
      </Link>
    </div>
  );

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

  return (
    <div className="w-full h-[calc(100dvh-136px)] sm:h-[calc(100dvh-120px)] min-h-0 flex gap-0 lg:gap-4">
      <div className="flex-1 min-w-0 min-h-0 flex flex-col">
        {empty ? (
          <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar">
            <div className="relative z-20 w-full max-w-3xl xl:max-w-4xl mx-auto flex flex-col gap-5 sm:gap-6 pt-2 sm:pt-4 pb-6 animate-in fade-in duration-300">
              <div className="flex justify-end">{toolbar}</div>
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
        ) : (
          <div className="flex-1 min-h-0 max-w-3xl xl:max-w-4xl w-full mx-auto flex flex-col">
            <div className="flex items-center justify-between gap-2 pb-2 shrink-0">
              <span className="flex items-center gap-2 min-w-0 text-xs font-medium" style={{ color: colors.textMuted }}>
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: chat.model ? colors.success : colors.danger }}
                />
                <span className="truncate">{chat.model ? chat.selectedModelLabel : 'No model available'}</span>
                <span className="hidden sm:inline" aria-hidden>·</span>
                <span className="hidden sm:inline shrink-0">Temp {chat.temperature.toFixed(1)}</span>
              </span>
              {toolbar}
            </div>

            <div ref={chat.chatStreamRef} className="flex-1 min-h-0 overflow-y-auto scroll-smooth">
              <div className="w-full px-1 sm:px-3 py-3 sm:py-4 space-y-5 sm:space-y-7">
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

            <div className="pt-2.5 sm:pt-3 pb-1 w-full shrink-0">
              {composer}
              <p className="hidden sm:block text-center text-[11px] mt-2" style={{ color: colors.textMuted }}>
                Enter to send · Shift+Enter for a new line
              </p>
            </div>
          </div>
        )}
      </div>

      <ChatHistoryPanel
        conversations={chat.conversations}
        activeConversationId={chat.activeConversationId}
        loadingHistory={chat.loadingHistory}
        open={rightOpen}
        mobileOpen={mobileDrawerOpen}
        onCloseDesktop={() => setRightOpen(false)}
        onCloseMobile={() => setMobileDrawerOpen(false)}
        onNewChat={chat.reset}
        onSelectConversation={(id) => void chat.selectConversation(id)}
        onDeleteConversation={(id) => void chat.deleteConversation(id)}
      />
    </div>
  );
}
