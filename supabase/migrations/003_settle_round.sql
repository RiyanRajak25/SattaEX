-- ═══════════════════════════════════════════════════════════════════
-- SattaEX Migration 003 — atomic round settlement RPC
-- Call via supabase.rpc('settle_round', {...}) from the client.
-- Atomically: validates balance, deducts fee, credits payout,
-- updates wager/win stats, inserts game_sessions row.
-- ═══════════════════════════════════════════════════════════════════

create or replace function public.settle_round(
  p_profile_id uuid,
  p_game_type text,
  p_game_name text,
  p_fee numeric,
  p_payout numeric,
  p_result text,
  p_detail text default ''
)
returns jsonb
language plpgsql
security definer set search_path = public
as $$
declare
  v_profile public.profiles%rowtype;
  v_won boolean := (p_result = 'win');
begin
  -- Lock the profile row to prevent races / double-spend
  select * into v_profile from public.profiles where id = p_profile_id for update;
  if not found then
    raise exception 'profile not found';
  end if;
  if v_profile.balance < p_fee then
    raise exception 'insufficient balance';
  end if;

  update public.profiles set
    balance = balance - p_fee + p_payout,
    total_bets = total_bets + 1,
    total_wins = total_wins + case when v_won then 1 else 0 end,
    total_wagered = total_wagered + p_fee
  where id = p_profile_id
  returning * into v_profile;

  insert into public.game_sessions (
    player_id, game_type, game_name, entry_fee, skill_score,
    max_possible_score, score_pct, multiplier, payout, result,
    duration_seconds, detail
  ) values (
    p_profile_id, p_game_type, p_game_name, p_fee, p_payout,
    p_fee * 3, round((p_payout / greatest(p_fee, 1)) * 100),
    round(p_payout / greatest(p_fee, 0.01), 3), p_payout, p_result,
    0, p_detail
  );

  return jsonb_build_object(
    'balance', v_profile.balance,
    'total_bets', v_profile.total_bets,
    'total_wins', v_profile.total_wins,
    'total_wagered', v_profile.total_wagered
  );
end;
$$;

grant execute on function public.settle_round(uuid, text, text, numeric, numeric, text, text) to authenticated;
grant execute on function public.settle_round(uuid, text, text, numeric, numeric, text, text) to anon;
