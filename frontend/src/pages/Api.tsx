import React, { useState } from 'react';
import { KeyRound, Copy, Check, Terminal, ExternalLink, ShieldCheck, Code2 } from 'lucide-react';
import { apiUrl } from '../api';
import { useTheme } from '../theme';
import { Card } from '../components/common/Card';
import { Button, IconButton } from '../components/common/Button';
import { Badge } from '../components/common/Badge';

const toAbsolute = (url: string) => (url.startsWith('/') ? `${window.location.origin}${url}` : url);

export default function ApiPage() {
  const { colors, mode } = useTheme();
  const isDark = mode === 'dark';
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const baseUrl = toAbsolute(apiUrl('/api/v1'));

  const copy = (text: string, key: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const endpoints = [
    { method: 'GET', path: '/api/v1/health', desc: 'Check status of the chat and media pipelines' },
    { method: 'POST', path: '/api/v1/chat/completions', desc: 'Stream chat completion tokens from local models' },
    { method: 'POST', path: '/api/v1/images/generations', desc: 'Dispatch a text-to-image generation job' },
    { method: 'POST', path: '/api/v1/videos/generations', desc: 'Dispatch cinematic text-to-video workflow job' },
    { method: 'GET', path: '/api/v1/models', desc: 'List active language and media models' },
    { method: 'GET', path: '/api/v1/jobs', desc: 'Retrieve asynchronous generation job queue status' },
    { method: 'GET', path: '/api/v1/jobs/{job_id}', desc: 'Poll execution details and video/image asset URLs' },
  ];

  const curlExample = `curl -X POST ${baseUrl}/chat/completions \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "llama3.2",
    "messages": [{"role": "user", "content": "Hello GearONE!"}],
    "stream": false
  }'`;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Base Configuration Card */}
        <Card
          headerTitle="Gateway Base Configuration"
          headerEyebrow="Environment"
          headerIcon={<KeyRound size={18} />}
          variant="default"
          padding="md"
        >
          <div className="space-y-4">
            <span className="text-xs font-medium" style={{ color: colors.textSecondary }}>
              Use this base URL for all gateway requests:
            </span>

            <div
              className="flex items-center justify-between p-3 rounded-xl font-mono text-xs"
              style={{
                backgroundColor: colors.secondarySoft,
                color: colors.text,
              }}
            >
              <span className="font-bold">{baseUrl}</span>
              <IconButton
                size="xs"
                variant="ghost"
                onClick={() => copy(baseUrl, 'base')}
                title="Copy Base URL"
                aria-label="Copy Base URL"
              >
                {copiedKey === 'base' ? <Check size={14} style={{ color: colors.success }} /> : <Copy size={14} />}
              </IconButton>
            </div>

            <div className="flex items-center gap-2 text-xs" style={{ color: colors.textMuted }}>
              <ShieldCheck size={14} style={{ color: colors.success }} />
              <span>CORS enabled for external clients.</span>
            </div>
          </div>
        </Card>

        {/* cURL Quickstart Card */}
        <Card
          headerTitle="cURL Quickstart"
          headerEyebrow="Command Line"
          headerIcon={<Terminal size={18} />}
          headerAction={
            <Button
              variant="ghost"
              size="xs"
              onClick={() => copy(curlExample, 'curl')}
              leftIcon={copiedKey === 'curl' ? <Check size={12} style={{ color: colors.success }} /> : <Copy size={12} />}
            >
              {copiedKey === 'curl' ? 'Copied' : 'Copy'}
            </Button>
          }
          variant="default"
          padding="none"
        >
          <div
            className="p-4 overflow-x-auto text-xs font-mono leading-relaxed"
            style={{
              backgroundColor: 'rgba(0, 0, 0, 0.45)',
              color: colors.text,
            }}
          >
            <pre className="m-0 font-mono text-[11px]">
              {curlExample}
            </pre>
          </div>
        </Card>
      </div>

      {/* Endpoints Registry */}
      <Card
        headerTitle="REST API Endpoints"
        headerEyebrow="Documentation"
        headerIcon={<Code2 size={18} />}
        variant="default"
        padding="none"
      >
        <div className="divide-y" style={{ borderColor: colors.borderLight }}>
          {endpoints.map((ep) => (
            <div
              key={ep.path}
              className="flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:p-5 gap-2 transition-colors hover:bg-white/5"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Badge
                  variant={ep.method === 'GET' ? 'success' : 'neutral'}
                  size="sm"
                  className="font-mono w-14 justify-center"
                >
                  {ep.method}
                </Badge>
                <code
                  className="font-mono text-xs sm:text-sm font-bold truncate"
                  style={{ color: colors.text }}
                >
                  {ep.path}
                </code>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 pl-16 sm:pl-0">
                <span className="text-xs truncate max-w-sm" style={{ color: colors.textSecondary }}>
                  {ep.desc}
                </span>
                <IconButton
                  size="xs"
                  variant="ghost"
                  onClick={() => copy(ep.path, ep.path)}
                  title="Copy path"
                  aria-label="Copy path"
                >
                  {copiedKey === ep.path ? <Check size={13} style={{ color: colors.success }} /> : <Copy size={13} />}
                </IconButton>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
