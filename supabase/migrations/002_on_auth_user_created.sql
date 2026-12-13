-- ═══════════════════════════════════════════════════════════════════
-- SattaEX Migration 002 — auto-create profile on Supabase Auth signup
-- Apply AFTER migration 001.
-- ═══════════════════════════════════════════════════════════════════

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (auth_id, username, balance, total_bets, total_wins,
    total_wagered, redeem_tier, login_streak, last_login_date, skill_rating,
    xp, level, achievements, quests, is_guest)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    500, 0, 0, 0, 0, 1, current_date::text, 1000,
    0, 1, '[]'::jsonb, '{}'::jsonb, false
  )
  on conflict (auth_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
