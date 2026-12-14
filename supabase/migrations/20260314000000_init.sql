-- 입만짐 initial schema: counters, daily stats, room heartbeats, RPCs, RLS

create extension if not exists pgcrypto;

-- Global counters (e.g. squat / "진짜 1회")
create table if not exists public.counters (
  kind text primary key,
  total bigint not null default 0 check (total >= 0),
  updated_at timestamptz not null default now()
);

insert into public.counters (kind, total)
values ('squat', 0)
on conflict (kind) do nothing;

-- Daily aggregate stats
create table if not exists public.daily_stats (
  date date primary key,
  visits integer not null default 0 check (visits >= 0),
  rest_count integer not null default 0 check (rest_count >= 0),
  pledge_count integer not null default 0 check (pledge_count >= 0),
  reps integer not null default 0 check (reps >= 0)
);

-- Soft room occupancy via client heartbeats (serverless-friendly)
create table if not exists public.room_heartbeats (
  session_id text primary key,
  room_id integer not null check (room_id >= 1),
  updated_at timestamptz not null default now()
);

create index if not exists room_heartbeats_room_updated_idx
  on public.room_heartbeats (room_id, updated_at desc);

-- RLS
alter table public.counters enable row level security;
alter table public.daily_stats enable row level security;
alter table public.room_heartbeats enable row level security;

-- Anonymous users: read counters / daily_stats only
create policy "anon_read_counters"
  on public.counters
  for select
  to anon, authenticated
  using (true);

create policy "anon_read_daily_stats"
  on public.daily_stats
  for select
  to anon, authenticated
  using (true);

-- Heartbeats: anyone can read for room assignment counts
create policy "anon_read_room_heartbeats"
  on public.room_heartbeats
  for select
  to anon, authenticated
  using (true);

create policy "anon_insert_room_heartbeats"
  on public.room_heartbeats
  for insert
  to anon, authenticated
  with check (true);

create policy "anon_update_room_heartbeats"
  on public.room_heartbeats
  for update
  to anon, authenticated
  using (true)
  with check (true);

create policy "anon_delete_room_heartbeats"
  on public.room_heartbeats
  for delete
  to anon, authenticated
  using (true);

grant select on public.counters to anon, authenticated;
grant select on public.daily_stats to anon, authenticated;
grant select, insert, update, delete on public.room_heartbeats to anon, authenticated;

-- Increment counter with abuse cap on n
create or replace function public.increment_counter(p_kind text, p_n integer)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_n integer;
  v_total bigint;
begin
  if p_kind is null or length(trim(p_kind)) = 0 then
    raise exception 'kind required';
  end if;

  v_n := greatest(0, least(coalesce(p_n, 0), 20));
  if v_n = 0 then
    select total into v_total from public.counters where kind = p_kind;
    return coalesce(v_total, 0);
  end if;

  insert into public.counters (kind, total, updated_at)
  values (p_kind, v_n, now())
  on conflict (kind) do update
    set total = public.counters.total + excluded.total,
        updated_at = now()
  returning total into v_total;

  insert into public.daily_stats (date, reps)
  values ((timezone('Asia/Seoul', now()))::date, v_n)
  on conflict (date) do update
    set reps = public.daily_stats.reps + excluded.reps;

  return v_total;
end;
$$;

revoke all on function public.increment_counter(text, integer) from public;
grant execute on function public.increment_counter(text, integer) to anon, authenticated;

-- Record a visit for today (KST)
create or replace function public.record_visit()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.daily_stats (date, visits)
  values ((timezone('Asia/Seoul', now()))::date, 1)
  on conflict (date) do update
    set visits = public.daily_stats.visits + 1;
end;
$$;

revoke all on function public.record_visit() from public;
grant execute on function public.record_visit() to anon, authenticated;

-- Record rest button press
create or replace function public.record_rest()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  insert into public.daily_stats (date, rest_count)
  values ((timezone('Asia/Seoul', now()))::date, 1)
  on conflict (date) do update
    set rest_count = public.daily_stats.rest_count + 1
  returning rest_count into v_count;
  return v_count;
end;
$$;

revoke all on function public.record_rest() from public;
grant execute on function public.record_rest() to anon, authenticated;

-- Upsert heartbeat and return assigned room occupancy snapshot
create or replace function public.upsert_room_heartbeat(
  p_session_id text,
  p_room_id integer
)
returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  if p_session_id is null or length(trim(p_session_id)) = 0 then
    raise exception 'session_id required';
  end if;
  if p_room_id is null or p_room_id < 1 then
    raise exception 'invalid room_id';
  end if;

  insert into public.room_heartbeats (session_id, room_id, updated_at)
  values (p_session_id, p_room_id, now())
  on conflict (session_id) do update
    set room_id = excluded.room_id,
        updated_at = now();
end;
$$;

revoke all on function public.upsert_room_heartbeat(text, integer) from public;
grant execute on function public.upsert_room_heartbeat(text, integer) to anon, authenticated;

-- Clean stale heartbeats (older than 90s) and count active rooms
create or replace function public.get_room_occupancy(p_max_rooms integer default 50)
returns table (room_id integer, occupants integer)
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.room_heartbeats
  where updated_at < now() - interval '90 seconds';

  return query
  with counts as (
    select rh.room_id, count(*)::integer as occupants
    from public.room_heartbeats rh
    where rh.updated_at >= now() - interval '60 seconds'
    group by rh.room_id
  )
  select g.room_id, coalesce(c.occupants, 0)::integer
  from generate_series(1, greatest(1, least(coalesce(p_max_rooms, 50), 200))) as g(room_id)
  left join counts c on c.room_id = g.room_id
  order by g.room_id;
end;
$$;

revoke all on function public.get_room_occupancy(integer) from public;
grant execute on function public.get_room_occupancy(integer) to anon, authenticated;

create or replace function public.count_online()
returns integer
language sql
security definer
set search_path = public
as $$
  select count(*)::integer
  from public.room_heartbeats
  where updated_at >= now() - interval '60 seconds';
$$;

revoke all on function public.count_online() from public;
grant execute on function public.count_online() to anon, authenticated;
