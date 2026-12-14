-- Spool Club leaderboards + ghost races (run once in the dedicated Spool
-- Supabase project, after cloud-save-setup.sql). Idempotent.
-- Boards: best 1/4-mile ET per player per class (overall / monster),
-- Club Cup weekly points vs real players. Ghost = the stored best run.
-- Anti-cheat: sanity bounds in table checks + RPCs; players can only
-- write their own rows (auth.uid()); boards are public-read; emails
-- are never stored in these tables (racer name only).

create table if not exists public.spool_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  racer_name text not null check (char_length(racer_name) between 2 and 24),
  updated_at timestamptz not null default now()
);

create table if not exists public.spool_times (
  user_id uuid not null references auth.users(id) on delete cascade,
  class text not null check (class in ('overall','monster')),
  car_id text not null check (char_length(car_id) between 1 and 40),
  car_name text not null check (char_length(car_name) between 1 and 60),
  tech text check (tech is null or char_length(tech) <= 60),
  stage int not null default 0 check (stage between 0 and 4),
  et numeric not null check (et between 5.5 and 30),
  mph numeric not null check (mph between 50 and 340),
  rt numeric not null check (rt between 0 and 2),
  splits jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, class)
);

create table if not exists public.spool_cup (
  user_id uuid not null references auth.users(id) on delete cascade,
  week int not null check (week between 0 and 5200),
  points int not null check (points between 0 and 10000),
  updated_at timestamptz not null default now(),
  primary key (user_id, week)
);

alter table public.spool_profiles enable row level security;
alter table public.spool_times enable row level security;
alter table public.spool_cup enable row level security;

drop policy if exists "profiles public read" on public.spool_profiles;
drop policy if exists "times public read" on public.spool_times;
drop policy if exists "cup public read" on public.spool_cup;
create policy "profiles public read" on public.spool_profiles for select using (true);
create policy "times public read" on public.spool_times for select using (true);
create policy "cup public read" on public.spool_cup for select using (true);

revoke all on public.spool_profiles, public.spool_times, public.spool_cup from anon, authenticated;
grant select on public.spool_profiles, public.spool_times, public.spool_cup to anon, authenticated;

-- Writes go through RPCs only: own-row enforced, best-only kept.
create or replace function public.spool_set_racer_name(p_name text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  insert into public.spool_profiles (user_id, racer_name, updated_at)
  values (auth.uid(), left(trim(p_name), 24), now())
  on conflict (user_id) do update
    set racer_name = excluded.racer_name, updated_at = now();
end $$;

create or replace function public.spool_submit_time(
  p_class text, p_car_id text, p_car_name text, p_tech text,
  p_stage int, p_et numeric, p_mph numeric, p_rt numeric, p_splits jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
declare improved boolean;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if p_class not in ('overall','monster') then raise exception 'bad class'; end if;
  if p_et < 5.5 or p_et > 30 or p_mph < 50 or p_mph > 340 or p_rt < 0 or p_rt > 2
     or p_stage < 0 or p_stage > 4 then
    raise exception 'time outside sanity bounds';
  end if;
  -- trap speed must roughly agree with ET (kills fabricated slips)
  if p_mph < (1200.0 / p_et) or p_mph > (1750.0 / p_et) then
    raise exception 'et/mph mismatch';
  end if;
  insert into public.spool_times as t
    (user_id, class, car_id, car_name, tech, stage, et, mph, rt, splits, updated_at)
  values (auth.uid(), p_class, left(p_car_id,40), left(p_car_name,60),
          left(p_tech,60), p_stage, p_et, p_mph, p_rt, p_splits, now())
  on conflict (user_id, class) do update
    set car_id = excluded.car_id, car_name = excluded.car_name,
        tech = excluded.tech, stage = excluded.stage, et = excluded.et,
        mph = excluded.mph, rt = excluded.rt, splits = excluded.splits,
        updated_at = now()
    where excluded.et < t.et
  returning true into improved;
  return coalesce(improved, false);
end $$;

create or replace function public.spool_submit_cup(p_week int, p_points int)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if p_week < 0 or p_week > 5200 or p_points < 0 or p_points > 10000 then
    raise exception 'cup score outside sanity bounds';
  end if;
  insert into public.spool_cup as c (user_id, week, points, updated_at)
  values (auth.uid(), p_week, p_points, now())
  on conflict (user_id, week) do update
    set points = greatest(c.points, excluded.points), updated_at = now();
end $$;

revoke all on function public.spool_set_racer_name(text) from public, anon;
revoke all on function public.spool_submit_time(text,text,text,text,int,numeric,numeric,numeric,jsonb) from public, anon;
revoke all on function public.spool_submit_cup(int,int) from public, anon;
grant execute on function public.spool_set_racer_name(text) to authenticated;
grant execute on function public.spool_submit_time(text,text,text,text,int,numeric,numeric,numeric,jsonb) to authenticated;
grant execute on function public.spool_submit_cup(int,int) to authenticated;
