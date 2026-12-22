import React, { useState } from 'react';
import { Search, RefreshCw, Filter } from 'lucide-react';
import { useTheme } from '../../theme';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { EmptyState } from '../common/EmptyState';
import { Input } from '../common/Input';

export interface ColumnDef<T> {
  key: string;
  header: string;
  render: (item: T) => React.ReactNode;
  className?: string;
  headerClassName?: string;
}

export interface DataTableProps<T> {
  title: string;
  eyebrow?: string;
  icon?: React.ReactNode;
  columns: ColumnDef<T>[];
  data: T[];
  keyExtractor: (item: T) => string;
  searchPlaceholder?: string;
  searchFilter?: (item: T, query: string) => boolean;
  onRefresh?: () => void;
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  headerActions?: React.ReactNode;
}

export function DataTable<T>({
  title,
  eyebrow,
  icon,
  columns,
  data,
  keyExtractor,
  searchPlaceholder = 'Search records...',
  searchFilter,
  onRefresh,
  isLoading = false,
  emptyTitle = 'No Records Found',
  emptyDescription = 'No data currently available.',
  headerActions,
}: DataTableProps<T>) {
  const { colors, mode } = useTheme();
  const isDark = mode === 'dark';
  const [search, setSearch] = useState('');

  const filteredData = searchFilter && search.trim()
    ? data.filter((item) => searchFilter(item, search.trim().toLowerCase()))
    : data;

  return (
    <Card
      headerTitle={title}
      headerEyebrow={eyebrow}
      headerIcon={icon}
      headerAction={
        <div className="flex items-center gap-2">
          {headerActions}
          {onRefresh && (
            <Button
              variant="secondary"
              size="sm"
              onClick={onRefresh}
              isLoading={isLoading}
              leftIcon={<RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />}
            >
              Refresh
            </Button>
          )}
        </div>
      }
      variant="default"
      padding="none"
    >
      {/* Search / Filter Subheader */}
      {searchFilter && (
        <div
          className="py-3 sm:py-4 flex items-center justify-between gap-3"
        >
          <div className="flex-1 max-w-sm">
            <Input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={searchPlaceholder}
              leftIcon={<Search size={15} />}
            />
          </div>

          <Badge variant="neutral" size="sm">
            {filteredData.length} Total
          </Badge>
        </div>
      )}

      {/* Table Content */}
      {filteredData.length > 0 ? (
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr
                className="border-b transition-colors"
                style={{ borderColor: colors.borderLight }}
              >
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={`px-3 sm:px-4 py-3.5 text-[10px] font-bold uppercase tracking-wider select-none ${col.headerClassName || ''}`}
                    style={{ color: colors.textMuted }}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y text-xs sm:text-sm font-medium" style={{ borderColor: colors.borderLight }}>
              {filteredData.map((item) => (
                <tr
                  key={keyExtractor(item)}
                  className="transition-colors hover:bg-white/5"
                >
                  {columns.map((col) => (
                    <td key={col.key} className={`px-3 sm:px-4 py-4 ${col.className || ''}`} style={{ color: colors.text }}>
                      {col.render(item)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          title={emptyTitle}
          description={emptyDescription}
          className="py-12"
        />
      )}
    </Card>
  );
}
