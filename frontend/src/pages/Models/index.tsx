import React, { useMemo } from 'react';
import { Layers } from 'lucide-react';
import { useTheme } from '../../theme';
import { DataTable } from '../../components/tables';
import { useReportPageLoading } from '../../components/common/Loading/PageLoadingContext';
import { engineLabel, useModels } from './hooks/useModels';
import { buildModelColumns } from './components/modelColumns';

export default function ModelsPage() {
  const { colors, mode } = useTheme();
  const isDark = mode === 'dark';
  const { models, loading, load } = useModels();
  useReportPageLoading('models', loading);

  const columns = useMemo(() => buildModelColumns(colors, isDark), [colors, isDark]);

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
