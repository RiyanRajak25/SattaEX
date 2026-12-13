-- ═══════════════════════════════════════════════════════════════════
-- SattaEX Migration 000 — FULL SCHEMA (fresh project)
-- Creates every table the client + admin panel expects.
-- Run FIRST, then 001 → 002 → 003.
-- ═══════════════════════════════════════════════════════════════════

create extension if not exists pgcrypto;

-- ── PROFILES ──
create table if not exists public.profiles (
id uuid primary key default gen_random_uuid(),
auth_id uuid unique,
username text unique not null,
password_hash text,                       -- legacy SHA-256, kept for migration bridge
balance numeric not null default 500,
total_bets integer not null default 0,
total_wins integer not null default 0,
total_wagered numeric not null default 0,
redeem_tier integer not null default 0,
phone_number text,
login_streak integer not null default 1,
last_login_date text,
skill_rating integer not null default 1000,
xp integer not null default 0,
level integer not null default 1,
achievements jsonb not null default '[]'::jsonb,
quests jsonb not null default '{}'::jsonb,
is_guest boolean not null default false,
is_banned boolean not null default false,
free_week text,                            -- ISO week id of last free-token claim
free_claimed numeric not null default 0,   -- tokens claimed this week
created_at timestamptz not null default now()
);

create index if not exists idx_profiles_auth_id on public.profiles(auth_id);
create index if not exists idx_profiles_username on public.profiles(username);
create index if not exists idx_profiles_balance on public.profiles(balance desc);

-- ── GAME SESSIONS (per-round history) ──
create table if not exists public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.profiles(id) on delete cascade,
  game_type text not null,
  game_name text,
  entry_fee numeric not null default 0,
  skill_score numeric,
  max_possible_score numeric,
  score_pct numeric,
  multiplier numeric,
  payout numeric not null default 0,
  result text not null default 'loss',
  duration_seconds integer,
  detail text,
  created_at timestamptz not null default now()
);
create index if not exists idx_sessions_player on public.game_sessions(player_id, created_at desc);

-- ── BETS (standard/DB-driven events) ──
create table if not exists public.bets (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.profiles(id) on delete cascade,
  game_type text,
  chosen_option text,
  winning_option text,
  amount numeric not null default 0,
  payout numeric not null default 0,
  result text not null default 'loss',
  created_at timestamptz not null default now()
);
create index if not exists idx_bets_player on public.bets(player_id, created_at desc);

-- ── BET EVENTS (admin-managed standard games) ──
create table if not exists public.bet_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  category text,
  options jsonb not null default '[]'::jsonb,   -- [{label, multiplier, is_winner?}]
  winning_option text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ── REDEEM REQUESTS ──
create table if not exists public.redeem_requests (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.profiles(id) on delete cascade,
  tokens_redeemed numeric not null,
  tier_id integer not null default 1,
  status text not null default 'pending',       -- pending | approved | rejected
  gift_card_code text,
  admin_note text,
  rejection_reason text,
  processed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists idx_redeem_status on public.redeem_requests(status, created_at desc);

-- ── PAYMENTS (written by /verify-payment edge function) ──
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  player_id uuid references public.profiles(id) on delete set null,
  package_id text,
  amount_inr numeric not null default 0,
  tokens_credited integer not null default 0,
  status text not null default 'created',       -- created | paid | failed
  stripe_session_id text,
  stripe_payment_intent text,
  razorpay_payment_id text,
  created_at timestamptz not null default now()
);
create index if not exists idx_payments_player on public.payments(player_id, created_at desc);
create unique index if not exists idx_payments_session on public.payments(stripe_session_id) where stripe_session_id is not null;
