import React from 'react';
import { Check, Code2, Copy } from 'lucide-react';
import { useTheme } from '../../../theme';
import { Card } from '../../../components/common/Card';
import { IconButton } from '../../../components/common/Button';
import { Badge } from '../../../components/common/Badge';
import { ENDPOINTS } from '../hooks/useApiPage';

interface EndpointsListProps {
  copiedKey: string | null;
  onCopy: (text: string, key: string) => void;
}

export const EndpointsList: React.FC<EndpointsListProps> = ({ copiedKey, onCopy }) => {
  const { colors } = useTheme();

  return (
    <Card
      headerTitle="REST API Endpoints"
      headerEyebrow="Documentation"
      headerIcon={<Code2 size={18} />}
      variant="default"
      padding="none"
    >
      <div className="divide-y" style={{ borderColor: colors.borderLight }}>
        {ENDPOINTS.map((ep) => (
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
              <code className="font-mono text-xs sm:text-sm font-bold truncate" style={{ color: colors.text }}>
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
                onClick={() => onCopy(ep.path, ep.path)}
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
  );
};
