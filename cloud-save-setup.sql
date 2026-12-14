-- Spool Club cloud save activation (one-time, owner paste)
-- Run in Supabase SQL editor for project kmzajxogtcsqldfwgtol, then put the
-- project's public anon key into SUPABASE_ANON_KEY in cloudsave.js and push.
-- Also add https://www.spoolclubcars.com and https://spoolclubcars.com to
-- Auth > URL Configuration > Redirect URLs.
create table if not exists public.spool_saves (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.spool_saves enable row level security;
drop policy if exists "own save read" on public.spool_saves;
drop policy if exists "own save write" on public.spool_saves;
drop policy if exists "own save update" on public.spool_saves;
create policy "own save read"   on public.spool_saves for select using (auth.uid() = user_id);
create policy "own save write"  on public.spool_saves for insert with check (auth.uid() = user_id);
create policy "own save update" on public.spool_saves for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
revoke all on public.spool_saves from anon;
grant select, insert, update on public.spool_saves to authenticated;
