import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../../../api';
import type { ChatMessage } from '../../../components/chat/ChatMessageItem';
import { useSettings } from '../../../settings';
import { buildModelOptions } from '../../../utils/modelLabels';

export interface Conversation {
  id: string;
  title: string;
  model?: string | null;
  created_at?: string;
  updated_at?: string;
}

function hasAccessToken(): boolean {
  return Boolean(
    localStorage.getItem('giva_access_token') || sessionStorage.getItem('giva_access_token'),
  );
}

function makeTitle(prompt: string): string {
  const trimmed = prompt.replace(/\s+/g, ' ').trim();
  if (!trimmed) return 'New chat';
  return trimmed.length > 50 ? `${trimmed.slice(0, 50).trimEnd()}…` : trimmed;
}

export function useChat() {
  const { settings, update } = useSettings();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [loadingHistory, setLoadingHistory] = useState(false);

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

  const loadMessages = useCallback(async (conversationId: string) => {
    setLoadingHistory(true);
    setError('');
    try {
      const rows = await api.db.listMessages(conversationId);
      if (Array.isArray(rows)) {
        setMessages(
          rows
            .filter((row: { role?: string; content?: string }) =>
              (row.role === 'user' || row.role === 'assistant' || row.role === 'system') &&
              typeof row.content === 'string',
            )
            .map((row: { role: ChatMessage['role']; content: string }) => ({
              role: row.role,
              content: row.content,
            })),
        );
      }
      setActiveConversationId(conversationId);
    } catch {
      // Keep UI usable even if history fetch fails
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    if (!hasAccessToken()) return;
    let cancelled = false;
    setLoadingHistory(true);
    api.db
      .listConversations()
      .then(async (rows) => {
        if (cancelled || !Array.isArray(rows)) return;
        setConversations(rows);
        if (rows.length > 0) {
          await loadMessages(rows[0].id);
        }
      })
      .catch(() => {
        // Ignore if user isn't authenticated or DB is unavailable
      })
      .finally(() => {
        if (!cancelled) setLoadingHistory(false);
      });
    return () => {
      cancelled = true;
    };
  }, [loadMessages]);

  const defaultModel =
    availableModels.find((name) => name.toLowerCase().includes('qwen')) || availableModels[0] || '';
  const model = settings.chatModel || defaultModel;
  const modelOptions = buildModelOptions(
    settings.chatModel && !availableModels.includes(settings.chatModel)
      ? [settings.chatModel, ...availableModels]
      : availableModels,
  );
  const selectedModelLabel = modelOptions.find((opt) => opt.value === model)?.label ?? 'Assistant';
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
    const priorMessages = messages;
    setMessages((current) => [...current, { role: 'user', content: prompt }]);
    setInput('');
    setLoading(true);
    setStreaming(false);
    setError('');

    let conversationId = activeConversationId;
    const shouldPersist = hasAccessToken();

    try {
      if (shouldPersist) {
        if (!conversationId) {
          try {
            const created = (await api.db.createConversation({
              title: makeTitle(prompt),
              model,
            })) as Conversation | null;
            if (created?.id) {
              conversationId = created.id;
              setActiveConversationId(created.id);
              setConversations((current) => [created, ...current]);
            }
          } catch {
            // Continue chatting even if DB persistence fails
          }
        }
        if (conversationId) {
          api.db
            .createMessage(conversationId, { role: 'user', content: prompt })
            .catch(() => {
              // Non-fatal persistence error
            });
        }
      }

      const requestMessages: ChatMessage[] = [];
      if (systemPrompt.trim()) {
        requestMessages.push({ role: 'system', content: systemPrompt.trim() });
      }
      requestMessages.push(...priorMessages, { role: 'user', content: prompt });

      setStreaming(true);
      setMessages((current) => [...current, { role: 'assistant', content: '' }]);

      let receivedContent = '';
      await api.streamChat(
        {
          model,
          messages: requestMessages,
          stream: true,
          temperature,
        },
        (chunk) => {
          receivedContent += chunk;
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
        },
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
      } else if (shouldPersist && conversationId) {
        api.db
          .createMessage(conversationId, { role: 'assistant', content: receivedContent })
          .catch(() => {
            // Non-fatal persistence error
          });
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Chat request failed');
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

  const reset = () => {
    setActiveConversationId(null);
    setMessages([]);
    setError('');
  };

  const selectConversation = async (conversationId: string) => {
    if (conversationId === activeConversationId || loading) return;
    await loadMessages(conversationId);
  };

  const deleteConversation = async (conversationId: string) => {
    try {
      await api.db.deleteConversation(conversationId);
      setConversations((current) => current.filter((c) => c.id !== conversationId));
      if (activeConversationId === conversationId) {
        setActiveConversationId(null);
        setMessages([]);
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to delete conversation');
    }
  };

  return {
    messages,
    conversations,
    activeConversationId,
    loadingHistory,
    input,
    setInput,
    loading,
    error,
    streaming,
    model,
    modelOptions,
    selectedModelLabel,
    temperature,
    canSend: !!input.trim() && !loading && !!model,
    chatStreamRef,
    inputRef,
    submit,
    reset,
    selectConversation,
    deleteConversation,
    onModelChange: (next: string) => update({ chatModel: next }),
  };
}
