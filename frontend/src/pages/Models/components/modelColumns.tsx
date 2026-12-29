import React from 'react';
import { Server } from 'lucide-react';
import type { Model } from '../../../api';
import type { ColumnDef } from '../../../components/tables';
import { Badge } from '../../../components/common/Badge';
import type { ThemeColors } from '../../../theme';
import { engineLabel } from '../hooks/useModels';

export function buildModelColumns(colors: ThemeColors, isDark: boolean): ColumnDef<Model>[] {
  return [
    {
      key: 'name',
      header: 'Model Name & ID',
      render: (model) => (
        <div className="flex flex-col min-w-0">
          <span className="font-bold tracking-tight text-xs sm:text-sm" style={{ color: colors.text }}>
            {model.name}
          </span>
          <span className="font-mono text-[10px] mt-0.5 truncate" style={{ color: colors.textMuted }}>
            {model.id}
          </span>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (model) => (
        <Badge variant="neutral" size="sm">
          {model.type}
        </Badge>
      ),
    },
    {
      key: 'engine',
      header: 'Engine',
      render: (model) => (
        <div className="flex items-center gap-1.5 font-semibold text-xs">
          <Server size={14} style={{ color: colors.textSecondary }} />
          <span className="capitalize" style={{ color: colors.text }}>
            {engineLabel(model.engine)}
          </span>
        </div>
      ),
    },
    {
      key: 'capabilities',
      header: 'Capabilities',
      render: (model) => (
        <div className="flex flex-wrap gap-1 max-w-xs">
          {model.capabilities.map((cap) => (
            <span
              key={cap}
              className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md border"
              style={{
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(15, 23, 42, 0.04)',
                borderColor: colors.borderLight,
                color: colors.textSecondary,
              }}
            >
              {cap}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (model) => (
        <Badge variant="success" size="sm" dot>
          {model.status || 'Active'}
        </Badge>
      ),
    },
  ];
}
