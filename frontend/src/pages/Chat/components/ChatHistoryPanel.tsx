import React from 'react';
import { ChevronRight, MessageSquare, Plus, Trash2, X } from 'lucide-react';
import { useTheme } from '../../../theme';
import { IconButton } from '../../../components/common/Button';
import type { Conversation } from '../hooks/useChat';

interface ChatHistoryPanelProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  loadingHistory: boolean;
  open: boolean;
  mobileOpen: boolean;
  onCloseDesktop: () => void;
  onCloseMobile: () => void;
  onNewChat: () => void;
  onSelectConversation: (conversationId: string) => void;
  onDeleteConversation: (conversationId: string) => void;
}

export const ChatHistoryPanel: React.FC<ChatHistoryPanelProps> = ({
  conversations,
  activeConversationId,
  loadingHistory,
  open,
  mobileOpen,
  onCloseDesktop,
  onCloseMobile,
  onNewChat,
  onSelectConversation,
  onDeleteConversation,
}) => {
  const { colors } = useTheme();

  const renderList = (onDone?: () => void) => (
    <div className="flex flex-col h-full gap-3 min-h-0">
      <button
        type="button"
        onClick={() => {
          onNewChat();
          onDone?.();
        }}
        className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all hover:brightness-110 border shrink-0"
        style={{
          backgroundColor: `${colors.accent}22`,
          borderColor: `${colors.accent}55`,
          color: colors.text,
        }}
      >
        <Plus size={15} />
        <span>New chat</span>
      </button>

      <div className="flex items-center justify-between px-1 shrink-0">
        <span
          className="text-[11px] font-semibold uppercase tracking-wider"
          style={{ color: colors.textMuted }}
        >
          Recent Chats
        </span>
        {conversations.length > 0 && (
          <span className="text-[11px] tabular-nums" style={{ color: colors.textMuted }}>
            {conversations.length}
          </span>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar space-y-1.5">
        {conversations.length === 0 ? (
          <div
            className="rounded-xl border border-dashed px-3 py-6 text-center text-xs"
            style={{ borderColor: colors.border, color: colors.textMuted }}
          >
            {loadingHistory ? 'Loading chats…' : 'Your saved chats will appear here.'}
          </div>
        ) : (
          conversations.map((conv) => {
            const isActive = conv.id === activeConversationId;
            return (
              <div
                key={conv.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  onSelectConversation(conv.id);
                  onDone?.();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectConversation(conv.id);
                    onDone?.();
                  }
                }}
                className="group flex items-center gap-2.5 rounded-xl border px-3 py-2.5 cursor-pointer transition-colors hover:bg-white/[0.06]"
                style={{
                  backgroundColor: isActive ? `${colors.accent}1f` : 'rgba(255,255,255,0.02)',
                  borderColor: isActive ? `${colors.accent}66` : 'rgba(255,255,255,0.06)',
                }}
              >
                <MessageSquare
                  size={14}
                  className="shrink-0"
                  style={{ color: isActive ? colors.accent : colors.textMuted }}
                />
                <span
                  className="flex-1 text-xs font-medium truncate"
                  style={{ color: isActive ? colors.text : colors.textSecondary }}
                  title={conv.title}
                >
                  {conv.title || 'New chat'}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteConversation(conv.id);
                  }}
                  aria-label="Delete conversation"
                  title="Delete conversation"
                  className="p-1 rounded-lg opacity-60 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity hover:bg-white/10 shrink-0"
                  style={{ color: colors.danger }}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <>
      {open && (
        <aside
          aria-label="Chat history"
          className="hidden lg:flex w-64 xl:w-72 shrink-0 flex-col border-l pl-4 pr-1 py-1 min-h-0"
          style={{ borderColor: colors.border }}
        >
          <div className="flex items-center justify-between mb-2 shrink-0">
            <span className="text-xs font-semibold" style={{ color: colors.text }}>
              History
            </span>
            <button
              type="button"
              onClick={onCloseDesktop}
              aria-label="Collapse chat history"
              title="Collapse chat history"
              className="inline-flex items-center gap-1 px-2.5 h-7 rounded-lg border text-[11px] font-medium transition-colors hover:bg-white/10"
              style={{
                backgroundColor: 'rgba(255,255,255,0.05)',
                borderColor: colors.border,
                color: colors.text,
              }}
            >
              <span>Hide</span>
              <ChevronRight size={14} />
            </button>
          </div>
          <div className="flex-1 min-h-0">{renderList()}</div>
        </aside>
      )}

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex justify-end lg:hidden">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <aside
            aria-label="Chat history"
            className="relative z-10 w-80 max-w-[85vw] h-[100dvh] border-l p-4 flex flex-col gap-3 shadow-2xl"
            style={{
              backgroundColor: colors.panel,
              borderColor: colors.border,
            }}
          >
            <div className="flex items-center justify-between shrink-0">
              <span className="text-sm font-semibold" style={{ color: colors.text }}>
                Chat History
              </span>
              <IconButton
                size="sm"
                variant="ghost"
                onClick={onCloseMobile}
                aria-label="Close chat history"
              >
                <X size={16} />
              </IconButton>
            </div>
            <div className="flex-1 min-h-0">{renderList(onCloseMobile)}</div>
          </aside>
        </div>
      )}
    </>
  );
};
