import { FormEvent, useEffect, useRef, useState } from 'react';
import { api } from '../../../api';
import type { ChatMessage } from '../../../components/chat/ChatMessageItem';
import { useSettings } from '../../../settings';
import { buildModelOptions } from '../../../utils/modelLabels';

export function useChat() {
  const { settings, update } = useSettings();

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

  const model = settings.chatModel || availableModels[0] || '';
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
    setMessages([]);
    setError('');
  };

  return {
    messages,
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
    onModelChange: (next: string) => update({ chatModel: next }),
  };
}
