-- ═══════════════════════════════════════════════════════════════════
-- SattaEX Migration 001 — Auth linkage, engagement columns, RLS
-- Apply in Supabase Dashboard → SQL Editor
-- ═══════════════════════════════════════════════════════════════════

-- 1) Link profiles to Supabase Auth users
alter table public.profiles
  add column if not exists auth_id uuid unique,
  add column if not exists xp integer not null default 0,
  add column if not exists level integer not null default 1,
  add column if not exists achievements jsonb not null default '[]'::jsonb,
  add column if not exists quests jsonb not null default '{}'::jsonb,
  add column if not exists is_guest boolean not null default false;

create index if not exists idx_profiles_auth_id on public.profiles(auth_id);
create index if not exists idx_profiles_balance on public.profiles(balance desc);

-- 2) Row Level Security — users can only touch their own profile.
--    Leaderboard reads need a public read policy on safe columns;
--    since Postgres can't restrict columns in a simple policy, we allow
--    SELECT for all (usernames/balances are public leaderboard data anyway)
--    but restrict writes to the owner.
alter table public.profiles enable row level security;

drop policy if exists "profiles_select_all" on public.profiles;
create policy "profiles_select_all" on public.profiles
  for select using (true);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth_id = auth.uid() or auth_id is null);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (
    auth_id = auth.uid()
    -- legacy rows not yet linked: allow update by matching id is NOT possible
    -- client-side; legacy users get linked on first Supabase-Auth login
    or (auth_id is null and false)
  );

-- game_sessions: users read/insert only their own
drop policy if exists "sessions_own" on public.game_sessions;
create policy "sessions_own" on public.game_sessions
  for all using (
    exists (select 1 from public.profiles p where p.id = game_sessions.player_id and p.auth_id = auth.uid())
  );

-- redeem_requests: owner only
drop policy if exists "redeem_own" on public.redeem_requests;
create policy "redeem_own" on public.redeem_requests
  for all using (
    exists (select 1 from public.profiles p where p.id = redeem_requests.player_id and p.auth_id = auth.uid())
  );

-- bet_events: everyone can read active events
drop policy if exists "events_read" on public.bet_events;
create policy "events_read" on public.bet_events
  for select using (is_active = true);
