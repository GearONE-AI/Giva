import React from 'react';
import { Check, Copy, KeyRound, ShieldCheck, Terminal } from 'lucide-react';
import { useTheme } from '../../theme';
import { Card } from '../../components/common/Card';
import { Button, IconButton } from '../../components/common/Button';
import { useApiPage } from './hooks/useApiPage';
import { EndpointsList } from './components/EndpointsList';

export default function ApiPage() {
  const { colors } = useTheme();
  const { baseUrl, curlExample, copiedKey, copy } = useApiPage();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
              style={{ backgroundColor: colors.secondarySoft, color: colors.text }}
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
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.45)', color: colors.text }}
          >
            <pre className="m-0 font-mono text-[11px]">{curlExample}</pre>
          </div>
        </Card>
      </div>

      <EndpointsList copiedKey={copiedKey} onCopy={copy} />
    </div>
  );
}
