import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Filter,
  RefreshCw,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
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
  /** Initial column width in pixels (enables smooth resizing). */
  width?: number;
  /** Minimum column width in pixels when dragging. Defaults to 80. */
  minWidth?: number;
  /** Whether the column is visible by default. Defaults to true. */
  defaultVisible?: boolean;
  /** Prevent user from hiding this column in the column picker. */
  hideable?: boolean;
  /** Enable sorting on this column header. */
  sortable?: boolean;
  /** Optional backend field name to send when sorting (defaults to `key`). */
  sortKey?: string;
  /** Pin this column to the left or right edge during horizontal scroll. */
  sticky?: 'left' | 'right';
}

export type SortDirection = 'asc' | 'desc';

export interface DataTableProps<T> {
  title?: string;
  eyebrow?: string;
  icon?: React.ReactNode;
  columns: ColumnDef<T>[];
  data: T[];
  keyExtractor: (item: T) => string;
  searchPlaceholder?: string;
  /** Client-side search fallback (used when `onSearchChange` is not provided). */
  searchFilter?: (item: T, query: string) => boolean;
  /** Controlled search query value. */
  searchValue?: string;
  /** Server-side search callback (debounced by 300ms). */
  onSearchChange?: (query: string) => void;
  /** Total row count from server (defaults to rendered row count). */
  totalCount?: number;
  /** Active sort column key (controlled for server-side sorting). */
  sortBy?: string | null;
  /** Active sort direction (controlled for server-side sorting). */
  sortDir?: SortDirection;
  /** Server-side sort change handler. */
  onSortChange?: (key: string, dir: SortDirection) => void;
  /** Current 1-indexed page number (controlled for server-side pagination). */
  page?: number;
  /** Number of rows per page. */
  pageSize?: number;
  /** Available page size choices. Defaults to [10, 25, 50, 100]. */
  pageSizeOptions?: number[];
  /** Server-side page change handler. */
  onPageChange?: (page: number) => void;
  /** Server-side page size change handler. */
  onPageSizeChange?: (pageSize: number) => void;
  /** Optional filter controls rendered inside the Filter popover. */
  filterContent?: React.ReactNode;
  /** Number of active filters to show on the Filter button badge. */
  activeFilterCount?: number;
  /** Allow users to toggle column visibility. Defaults to true. */
  enableColumnConfig?: boolean;
  /** Allow users to drag column borders to resize widths. Defaults to true. */
  enableColumnResize?: boolean;
  onRefresh?: () => void;
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  headerActions?: React.ReactNode;
}

const DEFAULT_MIN_WIDTH = 80;

export function DataTable<T>({
  title,
  eyebrow,
  icon,
  columns,
  data,
  keyExtractor,
  searchPlaceholder = 'Search records...',
  searchFilter,
  searchValue,
  onSearchChange,
  totalCount,
  sortBy,
  sortDir = 'asc',
  onSortChange,
  page = 1,
  pageSize = 25,
  pageSizeOptions = [10, 25, 50, 100],
  onPageChange,
  onPageSizeChange,
  filterContent,
  activeFilterCount = 0,
  enableColumnConfig = true,
  enableColumnResize = true,
  onRefresh,
  isLoading = false,
  emptyTitle = 'No Records Found',
  emptyDescription = 'No data currently available.',
  headerActions,
}: DataTableProps<T>) {
  const { colors } = useTheme();

  const [localSearch, setLocalSearch] = useState(searchValue ?? '');
  const [filterOpen, setFilterOpen] = useState(false);
  const [columnsOpen, setColumnsOpen] = useState(false);

  const initialVisible = useMemo(() => {
    const next: Record<string, boolean> = {};
    for (const col of columns) {
      next[col.key] = col.defaultVisible !== false;
    }
    return next;
  }, [columns]);

  const [visibleMap, setVisibleMap] = useState<Record<string, boolean>>(initialVisible);
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>(() => {
    const next: Record<string, number> = {};
    for (const col of columns) {
      if (typeof col.width === 'number') next[col.key] = col.width;
    }
    return next;
  });

  const filterRef = useRef<HTMLDivElement>(null);
  const columnsRef = useRef<HTMLDivElement>(null);

  const resizingRef = useRef<{
    key: string;
    startX: number;
    startWidth: number;
    minWidth: number;
  } | null>(null);

  // Sync controlled search value if provided
  useEffect(() => {
    if (searchValue !== undefined) setLocalSearch(searchValue);
  }, [searchValue]);

  // Keep visibility map synced when column definitions change
  useEffect(() => {
    setVisibleMap((prev) => {
      const next = { ...prev };
      let changed = false;
      for (const col of columns) {
        if (!(col.key in next)) {
          next[col.key] = col.defaultVisible !== false;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [columns]);

  // Debounce server-side search
  useEffect(() => {
    if (!onSearchChange) return;
    const timer = window.setTimeout(() => {
      onSearchChange(localSearch.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [localSearch, onSearchChange]);

  // Close Filter / Columns popovers when clicking outside or pressing Escape
  useEffect(() => {
    if (!filterOpen && !columnsOpen) return;
    const handleMouseDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (filterOpen && filterRef.current && !filterRef.current.contains(target)) {
        setFilterOpen(false);
      }
      if (columnsOpen && columnsRef.current && !columnsRef.current.contains(target)) {
        setColumnsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setFilterOpen(false);
        setColumnsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [filterOpen, columnsOpen]);

  // Global mouse listeners for smooth column resizing
  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      const active = resizingRef.current;
      if (!active) return;
      const delta = event.clientX - active.startX;
      const nextWidth = Math.max(active.minWidth, Math.round(active.startWidth + delta));
      setColumnWidths((prev) => ({ ...prev, [active.key]: nextWidth }));
    };

    const handleMouseUp = () => {
      if (!resizingRef.current) return;
      resizingRef.current = null;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  const startResize = (
    event: React.MouseEvent<HTMLDivElement>,
    col: ColumnDef<T>,
  ) => {
    event.preventDefault();
    event.stopPropagation();
    const th = event.currentTarget.parentElement;
    const startWidth = columnWidths[col.key] ?? th?.getBoundingClientRect().width ?? 160;
    resizingRef.current = {
      key: col.key,
      startX: event.clientX,
      startWidth,
      minWidth: col.minWidth ?? DEFAULT_MIN_WIDTH,
    };
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  };

  const visibleColumns = columns.filter((col) => visibleMap[col.key] !== false);
  const hasCustomWidths = visibleColumns.some((col) => typeof columnWidths[col.key] === 'number');

  const toggleColumn = (key: string) => {
    setVisibleMap((prev) => {
      const currentlyVisible = prev[key] !== false;
      const visibleCount = columns.filter((c) => prev[c.key] !== false).length;
      if (currentlyVisible && visibleCount <= 1) return prev;
      return { ...prev, [key]: !currentlyVisible };
    });
  };

  const resetColumns = () => {
    setVisibleMap(initialVisible);
    const nextWidths: Record<string, number> = {};
    for (const col of columns) {
      if (typeof col.width === 'number') nextWidths[col.key] = col.width;
    }
    setColumnWidths(nextWidths);
  };

  const showSearch = Boolean(onSearchChange || searchFilter);
  const filteredData =
    !onSearchChange && searchFilter && localSearch.trim()
      ? data.filter((item) => searchFilter(item, localSearch.trim().toLowerCase()))
      : data;

  const displayCount = totalCount ?? filteredData.length;
  const totalPages = Math.max(1, Math.ceil(displayCount / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const startItem = displayCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(displayCount, currentPage * pageSize);

  const handleSort = (col: ColumnDef<T>) => {
    if (!onSortChange || col.sortable === false) return;
    const key = col.sortKey ?? col.key;
    const nextDir: SortDirection = sortBy === key && sortDir === 'asc' ? 'desc' : 'asc';
    onSortChange(key, nextDir);
  };

  const hasHeader = Boolean(title || eyebrow || icon || headerActions);

  return (
    <Card
      headerTitle={title}
      headerEyebrow={eyebrow}
      headerIcon={icon}
      headerAction={
        hasHeader ? (
          <div className="flex items-center gap-2 flex-wrap justify-end">
            {headerActions}
            <Badge variant="neutral" size="sm">
              {displayCount} Total
            </Badge>
          </div>
        ) : undefined
      }
      variant="default"
      padding="none"
    >
      {/* IBM Carbon-style Data Table Toolbar */}
      <div
        className="px-3 sm:px-4 py-3 border-b flex flex-wrap items-center justify-between gap-4 sm:gap-6"
        style={{ borderColor: colors.borderLight }}
      >
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          {showSearch && (
            <div className="relative flex-1">
              <Input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder={searchPlaceholder}
                leftIcon={<Search size={15} />}
              />
              {localSearch && (
                <button
                  type="button"
                  onClick={() => setLocalSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-white/10"
                  style={{ color: colors.textMuted }}
                >
                  <X size={13} />
                </button>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {filterContent && (
            <div className="relative" ref={filterRef}>
              <Button
                variant="secondary"
                size="sm"
                className="w-[116px] justify-center"
                onClick={() => {
                  setFilterOpen((v) => !v);
                  setColumnsOpen(false);
                }}
                leftIcon={<Filter size={14} />}
              >
                <span>Filter</span>
                {activeFilterCount > 0 && (
                  <span
                    className="ml-1 inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold"
                    style={{ backgroundColor: colors.accent, color: '#fff' }}
                  >
                    {activeFilterCount}
                  </span>
                )}
              </Button>
              {filterOpen && (
                <div
                  className="absolute right-0 mt-2 w-72 rounded-xl border p-3 shadow-2xl z-40"
                  style={{
                    backgroundColor: colors.panel,
                    borderColor: colors.border,
                  }}
                >
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-semibold" style={{ color: colors.text }}>
                      Filters
                    </span>
                    <button
                      type="button"
                      onClick={() => setFilterOpen(false)}
                      aria-label="Close filters"
                      className="p-1 rounded hover:bg-white/10"
                      style={{ color: colors.textMuted }}
                    >
                      <X size={13} />
                    </button>
                  </div>
                  {filterContent}
                </div>
              )}
            </div>
          )}

          {enableColumnConfig && (
            <div className="relative" ref={columnsRef}>
              <Button
                variant="secondary"
                size="sm"
                className="w-[116px] justify-center"
                onClick={() => {
                  setColumnsOpen((v) => !v);
                  setFilterOpen(false);
                }}
                leftIcon={<Columns3 size={14} />}
              >
                Columns
              </Button>
              {columnsOpen && (
                <div
                  className="absolute right-0 mt-2 w-60 rounded-xl border p-3 shadow-2xl z-40"
                  style={{
                    backgroundColor: colors.panel,
                    borderColor: colors.border,
                  }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold" style={{ color: colors.text }}>
                      Configure Columns
                    </span>
                    <button
                      type="button"
                      onClick={resetColumns}
                      className="inline-flex items-center gap-1 text-[11px] font-medium hover:underline"
                      style={{ color: colors.textSecondary }}
                      title="Reset columns and widths"
                    >
                      <RotateCcw size={11} />
                      Reset
                    </button>
                  </div>
                  <div className="space-y-1 max-h-60 overflow-y-auto no-scrollbar">
                    {columns.map((col) => {
                      const checked = visibleMap[col.key] !== false;
                      const disabled = col.hideable === false;
                      return (
                        <label
                          key={col.key}
                          className={`flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-xs select-none transition-colors ${
                            disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer hover:bg-white/5'
                          }`}
                          style={{ color: colors.text }}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={disabled}
                            onChange={() => toggleColumn(col.key)}
                            className="rounded accent-cyan-400"
                          />
                          <span className="truncate flex-1">{col.header}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {onRefresh && (
            <Button
              variant="secondary"
              size="sm"
              className="w-[116px] justify-center"
              onClick={onRefresh}
              isLoading={isLoading}
              leftIcon={<RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />}
            >
              Refresh
            </Button>
          )}
        </div>
      </div>

      {/* Table Content */}
      {filteredData.length > 0 ? (
        <div className="overflow-x-auto w-full">
          <table
            className="w-full text-left border-collapse"
            style={hasCustomWidths ? { tableLayout: 'fixed' } : undefined}
          >
            <thead>
              <tr
                className="border-b transition-colors"
                style={{
                  borderColor: colors.borderLight,
                  backgroundColor: 'rgba(255,255,255,0.02)',
                }}
              >
                {visibleColumns.map((col) => {
                  const width = columnWidths[col.key];
                  const colSortKey = col.sortKey ?? col.key;
                  const canSort = Boolean(onSortChange && col.sortable !== false);
                  const isSorted = canSort && sortBy === colSortKey;
                  return (
                    <th
                      key={col.key}
                      aria-sort={
                        isSorted ? (sortDir === 'asc' ? 'ascending' : 'descending') : undefined
                      }
                      className={`relative group px-3 sm:px-4 py-3 text-[11px] font-semibold uppercase tracking-wider select-none whitespace-nowrap ${
                        col.sticky === 'right'
                          ? 'sticky right-0 z-20 border-l'
                          : col.sticky === 'left'
                            ? 'sticky left-0 z-20 border-r'
                            : ''
                      } ${col.headerClassName || ''}`}
                      style={{
                        color: isSorted ? colors.text : colors.textMuted,
                        width: width ? `${width}px` : undefined,
                        minWidth: `${col.minWidth ?? DEFAULT_MIN_WIDTH}px`,
                        backgroundColor: col.sticky ? colors.surface : undefined,
                        borderColor: col.sticky ? colors.borderLight : undefined,
                      }}
                    >
                      {canSort ? (
                        <button
                          type="button"
                          onClick={() => handleSort(col)}
                          className="w-full flex items-center gap-1.5 pr-2 text-left uppercase tracking-wider hover:text-white transition-colors"
                        >
                          <span className="truncate">{col.header}</span>
                          <span className="shrink-0 opacity-70">
                            {isSorted ? (
                              sortDir === 'asc' ? <ArrowUp size={13} /> : <ArrowDown size={13} />
                            ) : (
                              <ArrowUpDown size={12} className="opacity-40 group-hover:opacity-90" />
                            )}
                          </span>
                        </button>
                      ) : (
                        <span className="block truncate pr-2">{col.header}</span>
                      )}
                      {enableColumnResize && (
                        <div
                          role="separator"
                          aria-orientation="vertical"
                          aria-label={`Resize ${col.header} column`}
                          onMouseDown={(e) => startResize(e, col)}
                          className="absolute top-0 right-0 h-full w-2 cursor-col-resize flex items-center justify-center z-10"
                        >
                          <span className="w-[2px] h-5 rounded-full bg-white/10 group-hover:bg-white/40 transition-colors" />
                        </div>
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody
              className="divide-y text-xs sm:text-sm font-medium"
              style={{ borderColor: colors.borderLight }}
            >
              {filteredData.map((item) => (
                <tr key={keyExtractor(item)} className="transition-colors hover:bg-white/[0.04]">
                  {visibleColumns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-3 sm:px-4 py-3.5 overflow-hidden text-ellipsis ${
                        col.sticky === 'right'
                          ? 'sticky right-0 z-10 border-l'
                          : col.sticky === 'left'
                            ? 'sticky left-0 z-10 border-r'
                            : ''
                      } ${col.className || ''}`}
                      style={{
                        color: colors.text,
                        backgroundColor: col.sticky ? colors.surface : undefined,
                        borderColor: col.sticky ? colors.borderLight : undefined,
                      }}
                    >
                      {col.render(item)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title={emptyTitle} description={emptyDescription} className="py-12" />
      )}

      {/* Server-side Pagination Footer */}
      {(onPageChange || onPageSizeChange) && (
        <div
          className="px-3 sm:px-4 py-2.5 border-t flex flex-wrap items-center justify-between gap-3 text-xs"
          style={{ borderColor: colors.borderLight, color: colors.textSecondary }}
        >
          <div className="flex items-center gap-2">
            <span>Items per page:</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange?.(Number(e.target.value))}
              aria-label="Items per page"
              className="rounded-lg border px-2 py-1 text-xs outline-none bg-transparent cursor-pointer"
              style={{ borderColor: colors.border, color: colors.text }}
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt} style={{ color: '#000' }}>
                  {opt}
                </option>
              ))}
            </select>
            <span className="hidden sm:inline tabular-nums ml-2" style={{ color: colors.textMuted }}>
              {startItem}–{endItem} of {displayCount} items
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="tabular-nums" style={{ color: colors.textMuted }}>
              Page {currentPage} of {totalPages}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={currentPage <= 1 || isLoading}
                onClick={() => onPageChange?.(currentPage - 1)}
                aria-label="Previous page"
                className="w-7 h-7 rounded-lg border flex items-center justify-center transition-colors hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ borderColor: colors.border, color: colors.text }}
              >
                <ChevronLeft size={14} />
              </button>
              <button
                type="button"
                disabled={currentPage >= totalPages || isLoading}
                onClick={() => onPageChange?.(currentPage + 1)}
                aria-label="Next page"
                className="w-7 h-7 rounded-lg border flex items-center justify-center transition-colors hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ borderColor: colors.border, color: colors.text }}
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
