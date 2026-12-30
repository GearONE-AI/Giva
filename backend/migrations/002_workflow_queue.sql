-- Workflow queue support for single-runner execution
-- Enforces only one running job at a time and exposes safe FIFO queue position.

-- 1. Track when a job actually starts running
alter table public.jobs
  add column if not exists started_at timestamptz;

-- 2. Enforce at most one running workflow globally
create unique index if not exists idx_jobs_single_running
  on public.jobs ((true))
  where status = 'running';

-- 3. Fast FIFO ordering for queued and running jobs
create index if not exists idx_jobs_queue_fifo
  on public.jobs (created_at asc)
  where status in ('queued', 'running');

-- 4. Safe aggregate queue status RPC (does not expose other users' prompts or IDs)
create or replace function public.get_queue_status(p_job_id text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_active_count integer;
  v_total_queued integer;
  v_job_status text;
  v_job_created_at timestamptz;
  v_position integer;
  v_avg_seconds integer;
  v_estimated_wait integer;
begin
  if v_uid is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  select count(*)::integer into v_active_count
  from public.jobs
  where status = 'running';

  select count(*)::integer into v_total_queued
  from public.jobs
  where status = 'queued';

  select greatest(15, coalesce(round(avg(duration_ms) / 1000.0)::integer, 45))
  into v_avg_seconds
  from (
    select duration_ms
    from public.jobs
    where status = 'completed' and duration_ms is not null and duration_ms between 2000 and 3600000
    order by completed_at desc nulls last
    limit 20
  ) recent;

  if p_job_id is not null then
    select status, created_at
    into v_job_status, v_job_created_at
    from public.jobs
    where id = p_job_id and user_id = v_uid;

    if v_job_status = 'running' then
      v_position := 0;
      v_estimated_wait := 0;
    elsif v_job_status = 'queued' then
      select count(*)::integer into v_position
      from public.jobs
      where status = 'queued' and created_at <= v_job_created_at;

      v_estimated_wait := (v_active_count + greatest(0, v_position - 1)) * v_avg_seconds;
    end if;
  else
    v_estimated_wait := (v_active_count + v_total_queued) * v_avg_seconds;
  end if;

  return jsonb_build_object(
    'active_count', v_active_count,
    'total_queued', v_total_queued,
    'position', v_position,
    'job_status', v_job_status,
    'avg_duration_seconds', v_avg_seconds,
    'estimated_wait_seconds', v_estimated_wait
  );
end;
$$;

revoke execute on function public.get_queue_status(text) from public, anon;
grant execute on function public.get_queue_status(text) to authenticated, service_role;
