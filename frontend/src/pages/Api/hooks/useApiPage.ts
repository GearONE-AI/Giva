import { useState } from 'react';
import { apiUrl } from '../../../api';

const toAbsolute = (url: string) => (url.startsWith('/') ? `${window.location.origin}${url}` : url);

export const ENDPOINTS = [
  { method: 'GET', path: '/api/v1/health', desc: 'Check status of the chat and media pipelines' },
  { method: 'POST', path: '/api/v1/chat/completions', desc: 'Stream chat completion tokens from local models' },
  { method: 'POST', path: '/api/v1/images/generations', desc: 'Dispatch a text-to-image generation job' },
  { method: 'POST', path: '/api/v1/videos/generations', desc: 'Dispatch cinematic text-to-video workflow job' },
  { method: 'GET', path: '/api/v1/models', desc: 'List active language and media models' },
  { method: 'GET', path: '/api/v1/jobs', desc: 'Retrieve asynchronous generation job queue status' },
  { method: 'GET', path: '/api/v1/jobs/{job_id}', desc: 'Poll execution details and video/image asset URLs' },
];

export function useApiPage() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const baseUrl = toAbsolute(apiUrl('/api/v1'));

  const copy = (text: string, key: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const curlExample = `curl -X POST ${baseUrl}/chat/completions \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "llama3.2",
    "messages": [{"role": "user", "content": "Hello GearONE!"}],
    "stream": false
  }'`;

  return { baseUrl, curlExample, copiedKey, copy };
}
