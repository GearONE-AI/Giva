import React, { useEffect, useState } from 'react';
import { Layers, Cpu, Server, Sparkles } from 'lucide-react';
import { api, type Model } from '../api';
import { useTheme } from '../theme';
import { DataTable, ColumnDef } from '../components/tables';
import { Badge } from '../components/common/Badge';

/** Backend engines are never shown by name; they are presented as platform capabilities. */
const engineLabel = (engine: string) =>
  engine === 'ollama' ? 'Language' : engine === 'comfyui' ? 'Media' : 'Platform';

export default function ModelsPage() {
  const { colors, mode } = useTheme();
  const isDark = mode === 'dark';
  const [models, setModels] = useState<Model[]>([]);
  const [loading, setLoading] = useState(false);

  const load = () => {
    setLoading(true);
    api.models()
      .then((response) => setModels(response.data))
      .catch(() => undefined)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const columns: ColumnDef<Model>[] = [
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

  return (
    <div className="space-y-6">
      <DataTable
        title="Model Registry"
        eyebrow="AI Assets"
        icon={<Layers size={18} />}
        columns={columns}
        data={models}
        keyExtractor={(m) => m.id}
        onRefresh={load}
        isLoading={loading}
        searchPlaceholder="Filter models by name or engine..."
        searchFilter={(m, query) =>
          m.name.toLowerCase().includes(query) ||
          m.id.toLowerCase().includes(query) ||
          engineLabel(m.engine).toLowerCase().includes(query) ||
          m.type.toLowerCase().includes(query)
        }
        emptyTitle="No Models Discovered"
        emptyDescription="Ensure your local services are running with downloaded model weights."
      />
    </div>
  );
}
