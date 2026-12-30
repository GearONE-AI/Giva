import React, { useRef, useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { BrandMark } from '../common/Brand';
import { Button } from '../common/Button';
import { BRAND } from '../../brand';
import { useTheme } from '../../theme';
import { TypingIndicator } from '../common/Loading';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatMessageItemProps {
  message: ChatMessage;
  isStreaming?: boolean;
  modelName?: string;
}

/* -------------------------------------------------------------------------- */
/* Lightweight content rendering: fenced code blocks + inline code.            */
/* Content is always rendered as React text nodes, never as HTML.              */
/* -------------------------------------------------------------------------- */

type Block = { type: 'text' | 'code'; content: string; lang: string };

function parseBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  // An unclosed fence (mid-stream) is treated as code until the end of the text.
  const fence = /```([\w+#.-]*)[^\S\n]*\n?([\s\S]*?)(?:```|$)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = fence.exec(text)) !== null) {
    if (match.index > last) blocks.push({ type: 'text', content: text.slice(last, match.index), lang: '' });
    blocks.push({ type: 'code', content: match[2].replace(/\n$/, ''), lang: match[1] });
    last = fence.lastIndex;
    if (match[0].length === 0) fence.lastIndex += 1;
  }
  if (last < text.length) blocks.push({ type: 'text', content: text.slice(last), lang: '' });
  return blocks;
}

const CodeBlock: React.FC<{ code: string; lang: string }> = ({ code, lang }) => {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-3 rounded-2xl overflow-hidden" style={{ backgroundColor: '#05070d' }}>
      <div
        className="flex items-center justify-between px-4 h-9 text-[11px] font-semibold"
        style={{ backgroundColor: 'rgba(255,255,255,0.05)', color: '#8f9db8' }}
      >
        <span className="uppercase tracking-wider">{lang || 'code'}</span>
        <button
          type="button"
          onClick={copy}
          aria-label="Copy code"
          className="inline-flex items-center gap-1.5 cursor-pointer transition-colors hover:text-white"
        >
          {copied ? <Check size={12} style={{ color: '#34d399' }} /> : <Copy size={12} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="px-4 py-3 overflow-x-auto text-[13px] leading-relaxed font-mono" style={{ color: '#e8edf8' }}>
        <code>{code}</code>
      </pre>
    </div>
  );
};

const InlineText: React.FC<{ text: string }> = ({ text }) => {
  const { colors } = useTheme();
  return (
    <>
      {text.split(/(`[^`\n]+`)/g).map((part, i) =>
        part.length > 2 && part.startsWith('`') && part.endsWith('`') ? (
          <code
            key={i}
            className="px-1.5 py-0.5 rounded-md text-[0.85em] font-mono"
            style={{ backgroundColor: colors.secondarySoft, color: colors.text }}
          >
            {part.slice(1, -1)}
          </code>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        ),
      )}
    </>
  );
};

const MessageContent: React.FC<{ content: string }> = ({ content }) => (
  <>
    {parseBlocks(content).map((block, i) =>
      block.type === 'code' ? (
        <CodeBlock key={i} code={block.content} lang={block.lang} />
      ) : (
        <span key={i} className="whitespace-pre-wrap break-words">
          <InlineText text={block.content} />
        </span>
      ),
    )}
  </>
);

/* -------------------------------------------------------------------------- */
/* Message                                                                     */
/* -------------------------------------------------------------------------- */

export const ChatMessageItem: React.FC<ChatMessageItemProps> = ({
  message,
  isStreaming = false,
  modelName,
}) => {
  const { colors, mode } = useTheme();
  const isDark = mode === 'dark';
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);
  const createdAt = useRef(new Date()).current;

  const time = createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const handleCopy = () => {
    if (!message.content) return;
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  if (isUser) {
    return (
      <div className="flex justify-end w-full animate-in fade-in duration-200">
        <div className="flex flex-col items-end max-w-[85%] sm:max-w-[72%]">
          <div
            className="px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap break-words"
            style={{
              backgroundColor: isDark ? 'rgba(150, 170, 255, 0.16)' : 'rgba(30, 50, 110, 0.09)',
              color: colors.text,
              borderRadius: 20,
              borderBottomRightRadius: 6,
            }}
          >
            {message.content}
          </div>
          <span className="text-[10px] mt-1.5 px-1" style={{ color: colors.textMuted }}>
            {time}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="group w-full flex gap-3 animate-in fade-in duration-200">
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 transition-shadow ${
          isStreaming ? 'animate-pulse' : ''
        }`}
        style={{
          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.06)',
          border: `1px solid ${colors.border}`,
          boxShadow: isStreaming ? `0 0 0 3px ${colors.accentSoft}` : undefined,
        }}
      >
        <BrandMark size={22} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-xs font-bold" style={{ color: colors.text }}>
            {BRAND.name} AI
          </span>
          {modelName && (
            <span
              className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
              style={{ color: colors.textSecondary, backgroundColor: colors.secondarySoft }}
            >
              {modelName}
            </span>
          )}
          <span className="text-[10px]" style={{ color: colors.textMuted }}>
            {isStreaming && !message.content ? 'Thinking…' : time}
          </span>
        </div>

        <div
          className="text-sm leading-relaxed"
          style={{ color: colors.text }}
        >
          {message.content ? (
            <div
              className="px-4 py-3 rounded-2xl rounded-tl-md"
              style={{
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(15, 23, 42, 0.03)',
                border: `1px solid ${colors.borderLight}`,
              }}
            >
              <MessageContent content={message.content} />
              {isStreaming && (
                <span
                  className="inline-block w-1.5 h-4 ml-1 rounded-sm align-middle animate-pulse"
                  style={{ backgroundColor: colors.accent }}
                />
              )}
            </div>
          ) : isStreaming ? (
            <TypingIndicator label="Thinking…" />
          ) : (
            <span className="italic opacity-60">No response content</span>
          )}
        </div>

        {message.content && !isStreaming && (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={handleCopy}
            aria-label="Copy response"
            leftIcon={copied ? <Check size={12} /> : <Copy size={12} />}
            className="mt-2 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
            style={{
              backgroundColor: colors.secondarySoft,
              color: copied ? colors.success : colors.textSecondary,
            }}
          >
            {copied ? 'Copied' : 'Copy'}
          </Button>
        )}
      </div>
    </div>
  );
};
