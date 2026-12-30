import React from 'react';
import { ListChecks } from 'lucide-react';
import { useTheme } from '../../theme';
import { EmptyState } from '../../components/common/EmptyState';
import { Spinner } from '../../components/common/Loading';
import { useReportPageLoading } from '../../components/common/Loading/PageLoadingContext';
import { ConfirmDialog } from '../../components/common/Modal';
import { SegmentedControl } from '../../components/common/Tabs';
import { useJobs, type StatusFilter } from './hooks/useJobs';
import { JobsTable } from './components/JobsTable';

export default function JobsPage() {
  const { colors } = useTheme();
  const j = useJobs();
  useReportPageLoading('jobs', j.loading);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end gap-3 flex-wrap">
        <SegmentedControl<StatusFilter>
          size="sm"
          fullWidth={false}
          value={j.filter}
          onChange={j.setFilter}
          options={[
            { value: 'all', label: `All ${j.counts.all}` },
            { value: 'active', label: `Active ${j.counts.active}` },
            { value: 'completed', label: `Completed ${j.counts.completed}` },
            { value: 'failed', label: `Failed ${j.counts.failed}` },
          ]}
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: 'Total Jobs', value: j.counts.all, color: colors.text },
          { label: 'Active', value: j.counts.active, color: colors.warning },
          { label: 'Completed', value: j.counts.completed, color: colors.success },
          { label: 'Failed', value: j.counts.failed, color: colors.danger },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl px-4 py-3.5"
            style={{ backgroundColor: colors.surface, border: `1px solid ${colors.borderLight}` }}
          >
            <span className="block text-[11px] font-medium" style={{ color: colors.textMuted }}>
              {stat.label}
            </span>
            <span className="block text-xl font-bold tabular-nums mt-1" style={{ color: stat.color }}>
              {stat.value}
            </span>
          </div>
        ))}
      </div>

      {j.loading && j.jobs.length === 0 ? (
        <div className="flex justify-center py-24">
          <Spinner size={32} />
        </div>
      ) : j.failed && j.jobs.length === 0 ? (
        <EmptyState
          icon={<ListChecks size={36} />}
          title="Unable to load job queue"
          description="The gateway could not be reached. Check the connection and try again."
        />
      ) : j.visible.length === 0 ? (
        <EmptyState
          icon={<ListChecks size={36} />}
          title="No matching jobs"
          description="Queue image or video creations from the studios to monitor async progress here."
        />
      ) : (
        <JobsTable
          jobs={j.visible}
          copiedId={j.copiedId}
          onCopy={j.handleCopy}
          onRefresh={j.load}
          isLoading={j.loading}
          activeFilterCount={j.filter === 'all' ? 0 : 1}
          filterContent={
            <div className="space-y-2">
              <span className="block text-[11px] font-medium" style={{ color: colors.textMuted }}>
                Status
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'active', 'completed', 'failed'] as StatusFilter[]).map((status) => {
                  const active = j.filter === status;
                  const label =
                    status === 'all'
                      ? `All (${j.counts.all})`
                      : status === 'active'
                        ? `Active (${j.counts.active})`
                        : status === 'completed'
                          ? `Completed (${j.counts.completed})`
                          : `Failed (${j.counts.failed})`;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => j.setFilter(status)}
                      className="px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer"
                      style={{
                        backgroundColor: active ? `${colors.accent}22` : 'transparent',
                        borderColor: active ? `${colors.accent}66` : colors.border,
                        color: active ? colors.text : colors.textSecondary,
                      }}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          }
          onDelete={(job) => {
            j.setDeleteError(null);
            j.setJobToDelete(job);
          }}
        />
      )}

      <ConfirmDialog
        isOpen={j.jobToDelete !== null}
        onClose={() => {
          if (j.deleting) return;
          j.setJobToDelete(null);
          j.setDeleteError(null);
        }}
        onConfirm={j.handleConfirmDelete}
        title="Delete job"
        description="This will remove the job record and any associated generated output file. This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        loading={j.deleting}
        error={j.deleteError}
      />
    </div>
  );
}
