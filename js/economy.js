/* ═══ ECONOMY — balance, sessions, wagers, redeem, daily bonus ═══ */

// ── Persistence layer: DB for registered users, localStorage for guests ──
async function dbUpdateProfile(fields) {
  if (!U || U.isGuest) return
  try { await SB.from('profiles').update(fields).eq('id', U.id) } catch (e) { console.warn('profile update', e) }
}

async function saveSession(gameType, gameName, fee, payout, result, detail) {
  const row = {
    game_type: gameType, game_name: gameName,
    entry_fee: fee, skill_score: payout, max_possible_score: fee * 3,
    score_pct: Math.round((payout / Math.max(fee, 1)) * 100),
    multiplier: parseFloat((payout / Math.max(fee, 0.01)).toFixed(3)),
    payout, result, duration_seconds: 0, detail: detail || ''
  }
  if (U.isGuest) {
    U.sessions.unshift({ ...row, created_at: new Date().toISOString() })
    if (U.sessions.length > 100) U.sessions.length = 100
    saveGuest()
    return
  }
  try {
    await SB.from('game_sessions').insert({ player_id: U.id, ...row })
  } catch (e) { console.warn('session save', e) }
}

// ── FINISH GAME — single settlement path for most games ──
async function finishGame(gameType, gameName, fee, payout, result, detail) {
  const nb = parseFloat(U.balance) + payout
  const nw = (parseFloat(U.total_wagered) || 0) + fee
  const won = result === 'win'
  const updates = {
    balance: nb,
    total_bets: (U.total_bets || 0) + 1,
    total_wins: (U.total_wins || 0) + (won ? 1 : 0),
    total_wagered: nw
  }
  await dbUpdateProfile(updates)
  await saveSession(gameType, gameName, fee, payout, result, detail)
  Object.assign(U, updates)
  if (U.isGuest) saveGuest()
  if (typeof Engagement !== 'undefined') Engagement.onGameEnd({ gameType, gameName, fee, payout, result, detail })
  rui()
  return { nb, won }
}

// For games that pre-deduct the stake then credit winnings later
// (Plinko, Advanced Dice, Spin Wheel)
async function deductStake(amt) {
  U.balance = parseFloat(U.balance) - amt
  await dbUpdateProfile({ balance: U.balance })
  if (U.isGuest) saveGuest()
  rui()
}

async function settleStakeRound(gameType, gameName, amt, pay, won, detail) {
  // amt was already deducted via deductStake — pay is gross payout to add back,
  // and wagered/bet stats still need recording.
  const nb = parseFloat(U.balance) + pay
  const nw = (parseFloat(U.total_wagered) || 0) + amt
  const updates = {
    balance: nb,
    total_bets: (U.total_bets || 0) + 1,
    total_wins: (U.total_wins || 0) + (won ? 1 : 0),
    total_wagered: nw
  }
  await dbUpdateProfile(updates)
  await saveSession(gameType, gameName, amt, pay, won ? 'win' : 'loss', detail)
  Object.assign(U, updates)
  if (U.isGuest) saveGuest()
  if (typeof Engagement !== 'undefined') Engagement.onGameEnd({ gameType, gameName, fee: amt, payout: pay, result: won ? 'win' : 'loss', detail })
  rui()
}

// ── BUILD RESULT HTML ──
function buildResult(gameId, emoji, title, resultClass, fee, payout, detail, onPlayAgain) {
  const profit = payout - fee
  const wonAmt = payout > 0
    ? `<div class="won-amount">+${fmt(profit)} tokens earned!</div>`
    : `<div class="lost-amount">Lost ${fmt(fee)} tokens</div>`
  const balLine = `<div style="font-size:12px;color:var(--muted);margin-bottom:16px">Balance: <strong style="color:var(--win)">${fmt(U.balance)} 🪙</strong></div>`
  const btn = payout > 0
    ? `<button class="btn-claim-big" onclick="closeModal('${gameId}')">✅ Claim & Close</button>`
    : `<button class="btn-claim-big" style="background:var(--panel-3);color:var(--muted)" onclick="closeModal('${gameId}')">❌ Close</button>`
  return `<div class="result-screen"><span class="re pop">${emoji}</span><div class="rt ${resultClass}">${title}</div>${wonAmt}${balLine}<div class="ri">${detail}</div>${btn}<button class="btn-play-again" onclick="${onPlayAgain}">🔄 Play Again</button></div>`
}

// ── ENTRY FEE ──
function checkFee(id) {
  const fee = Math.floor(parseFloat(g(id + '-fee').value))
  if (!fee || fee <= 0) { toast('Enter entry fee!', 'e'); return 0 }
  if (fee > parseFloat(U.balance)) { toast('Not enough tokens!', 'e'); return 0 }
  if (fee > 10000) { toast('Maximum entry fee is 10,000 tokens!', 'e'); return 0 }
  return fee
}

async function deductFee(fee) {
  U.balance = parseFloat(U.balance) - fee
  await dbUpdateProfile({ balance: U.balance })
  if (U.isGuest) saveGuest()
  rui()
}

// ── DAILY BONUS ──
function checkDailyBonus() {
  if (!U) return
  const today = new Date().toISOString().slice(0, 10), last = U.last_login_date
  if (last === today) { g('dbonus').classList.add('hidden'); return }
  const streak = U.login_streak || 0, isConsec = last && (new Date(today) - new Date(last)) <= 86400000 * 1.5
  const ns = isConsec ? streak + 1 : 1, bonus = ns >= 7 ? 200 : ns >= 3 ? 100 : 50
  g('bonus-title').textContent = `Day ${ns} Bonus! +${bonus} Tokens`
  g('bonus-sub').textContent = ns >= 7 ? '🔥 7-day streak!' : ns >= 3 ? `${7 - ns} days to 200 bonus!` : 'Come back tomorrow!'
  g('dbonus').classList.remove('hidden'); g('dbonus').dataset.s = ns; g('dbonus').dataset.b = bonus
}
async function claimBonus() {
  const d = g('dbonus'); if (d.classList.contains('hidden')) return
  const bonus = parseInt(d.dataset.b || 50), streak = parseInt(d.dataset.s || 1), today = new Date().toISOString().slice(0, 10)
  const nb = parseFloat(U.balance) + bonus
  await dbUpdateProfile({ balance: nb, login_streak: streak, last_login_date: today })
  U.balance = nb; U.login_streak = streak; U.last_login_date = today
  if (U.isGuest) saveGuest()
  rui()
  d.classList.add('hidden'); toast(`🎁 +${bonus} daily tokens! Streak: ${streak}🔥`, 'g')
  if (typeof Engagement !== 'undefined') Engagement.onBonusClaimed(bonus)
}

// ── HIDDEN FREE TOKENS (weekly cap) ──
const FREE_WEEKLY_CAP = 1000, FREE_CLAIM_STEP = 250
function weekId() {
  const d = new Date(), onejan = new Date(d.getFullYear(), 0, 1)
  const week = Math.ceil((((d - onejan) / 86400000) + onejan.getDay() + 1) / 7)
  return `${d.getFullYear()}-W${String(week).padStart(2, '0')}`
}
function freeClaimStatus() {
  if (!U) return { claimed: 0, remaining: 0, week: weekId() }
  const wk = weekId()
  const claimed = (U.free_week === wk) ? (parseFloat(U.free_claimed) || 0) : 0
  return { claimed, remaining: Math.max(0, FREE_WEEKLY_CAP - claimed), week: wk }
}
async function claimFreeTokens() {
  if (!U) return
  const st = freeClaimStatus()
  if (st.remaining <= 0) { toast('Weekly free-token limit reached — come back next week!', 'e'); return }
  const grant = Math.min(FREE_CLAIM_STEP, st.remaining)
  const nb = parseFloat(U.balance) + grant, nc = st.claimed + grant
  await dbUpdateProfile({ balance: nb, free_week: st.week, free_claimed: nc })
  U.balance = nb; U.free_week = st.week; U.free_claimed = nc
  if (U.isGuest) saveGuest()
  rui(); renderFreeClaim()
  toast(`🎁 +${grant} free tokens! (${Math.round(nc / FREE_WEEKLY_CAP * 100)}% of weekly cap)`, 'g')
}

// ── TIERED REDEEM ──
async function redeemTier(tid) {
  if (!U) return
  if (U.isGuest) { openAuth('signup'); toast('Create a free account to redeem rewards!', 'e'); return }
  const t = TIERS.find(x => x.id === tid); if (!t) return
  const bn = parseFloat(U.balance), wag = parseFloat(U.total_wagered || 0)
  if (bn < t.balReq) return toast(`Need ${fmt(t.balReq - bn)} more tokens!`, 'e')
  if (wag < t.wagReq) return toast(`Play games worth ${fmt(t.wagReq - wag)} more tokens first!`, 'e')
  if ((U.redeem_tier || 0) !== tid - 1) return toast('Complete previous tiers first!', 'e')
  const nb = bn - t.balReq
  try {
    await SB.from('redeem_requests').insert({ player_id: U.id, tokens_redeemed: t.balReq, status: 'pending' })
    await dbUpdateProfile({ balance: nb, redeem_tier: tid })
    U.balance = nb; U.redeem_tier = tid; rui(); toast(`🎁 ${t.reward} reward submitted! Processed within 24 hrs.`, 'g')
  } catch (e) { toast('Error redeeming.', 'e') }
}

// ── PHONE NUMBER ──
async function savePhoneNumber() {
  const raw = g('phone-input').value.replace(/[^0-9]/g, '')
  const msg = g('phone-msg')
  if (raw.length < 12 || raw.length > 13) {
    msg.textContent = '⚠️ Enter 12–13 digits with country code (e.g. 918888888888)'
    msg.style.color = 'var(--loss)'; return
  }
  if (raw.startsWith('0')) {
    msg.textContent = '⚠️ Do not include leading 0 — use country code directly (e.g. 91...)'
    msg.style.color = 'var(--loss)'; return
  }
  try {
    await dbUpdateProfile({ phone_number: raw })
    U.phone_number = raw
    if (U.isGuest) saveGuest()
    msg.textContent = '✅ Phone number saved! We will send your reward code to this number.'
    msg.style.color = 'var(--win)'
  } catch (e) {
    msg.textContent = '❌ Could not save — try again'
    msg.style.color = 'var(--loss)'
  }
}
