/* ═══ FEED — live wins, history, leaderboard ═══ */

// ── LIVE WIN TICKER ──
async function loadLiveFeed() {
  const GAME_NAMES = {
    ludo: 'Ludo Rush', andar_bahar: 'Andar Bahar', minesweeper: 'Minesweeper',
    rocket_crash: 'Rocket Crash', bullseye: 'Bullseye Archery', plinko: 'Plinko',
    adv_dice: 'Advanced Dice', spin_wheel: 'Spin Wheel', standard: 'a game',
    crash: 'Crash', dice_roll: 'Advanced Dice', wheel: 'Spin Wheel',
    tower: 'Tower Climb', crypto: 'Crypto Trade', crypto_trade: 'Crypto Trade',
    penalty: 'Penalty Kick', pen: 'Penalty Kick'
  }
  const FALLBACKS = [
    'Rahul won 1,200 tokens in Rocket Crash 🎉',
    'Priya won 850 tokens in Spin Wheel 🎉',
    'Amit won 3,500 tokens in Minesweeper 🎉',
    'Sunita won 960 tokens in Andar Bahar 🎉',
    'Vikram won 2,400 tokens in Plinko 🎉',
    'Neha won 1,800 tokens in Bullseye Archery 🎉',
    'Rohan won 5,000 tokens in Minesweeper 🎉',
  ]
  const fi = g('feed-inner')
  if (!fi) return
  try {
    let items = []
    const { data: sessions } = await SB.from('game_sessions')
      .select('payout,entry_fee,game_name,profiles(username)')
      .eq('result', 'win').order('created_at', { ascending: false }).limit(15)
    if (sessions && sessions.length) {
      sessions.forEach(s => {
        const name = esc(s.profiles?.username || 'Player')
        const profit = Math.floor((s.payout || 0) - (s.entry_fee || 0))
        if (profit > 0) items.push(
          `<span class="feed-name">${name}</span> <span class="feed-win">won ${fmt(profit)} tokens</span> <span class="feed-game">in ${esc(s.game_name || 'a game')} 🎉</span><span class="feed-dot">•</span>`
        )
      })
    }
    const { data: bets } = await SB.from('bets')
      .select('payout,amount,result,game_type,profiles(username)')
      .eq('result', 'win').order('created_at', { ascending: false }).limit(8)
    if (bets && bets.length) {
      bets.forEach(b => {
        const name = esc(b.profiles?.username || 'Player')
        const profit = Math.floor((b.payout || 0) - (b.amount || 0))
        const game = esc(GAME_NAMES[b.game_type] || 'a game')
        if (profit > 0) items.push(
          `<span class="feed-name">${name}</span> <span class="feed-win">won ${fmt(profit)} tokens</span> <span class="feed-game">in ${game} 🎉</span><span class="feed-dot">•</span>`
        )
      })
    }
    if (!items.length) {
      items = FALLBACKS.map(p => `<span class="feed-win">${p}</span><span class="feed-dot">•</span>`)
    }
    const html = items.join(' &nbsp; ')
    fi.innerHTML = html + ' &nbsp; ' + html
    const dur = Math.max(20, items.length * 4)
    fi.style.animationDuration = dur + 's'
  } catch (e) {
    console.error('loadLiveFeed error:', e)
    const html = FALLBACKS.map(p => `<span class="feed-win">${p}</span><span class="feed-dot">•</span>`).join(' &nbsp; ')
    fi.innerHTML = html + ' &nbsp; ' + html
  }
}

// ── HISTORY ──
async function loadHistory() {
  const c = g('hl')
  if (!c) return
  c.innerHTML = '<div class="empty"><div class="ei">⏳</div><p>Loading…</p></div>'

  const H_ICONS = {
    andar_bahar: '🃏', minesweeper: '💣', rocket_crash: '🚀', bullseye: '🎯',
    plinko: '🎳', adv_dice: '🎲', spin_wheel: '🎡', standard: '🎰',
    crash: '🚀', dice_roll: '🎲', wheel: '🎡', tower: '🧗',
    crypto: '📈', crypto_trade: '📈', penalty: '⚽', pen: '⚽',
    coin_flip: '🪙', dice: '🎲', number: '🔢', color: '🎨', high_low: '🃏',
    mines: '💣', rocket: '🚀', ab: '🃏', bull: '🎯', mine: '💣'
  }
  const H_NAMES = {
    andar_bahar: 'Andar Bahar', minesweeper: 'Minesweeper', rocket_crash: 'Rocket Crash',
    bullseye: 'Bullseye Archery', plinko: 'Plinko', adv_dice: 'Advanced Dice',
    spin_wheel: 'Spin Wheel', standard: 'Game', crash: 'Rocket Crash',
    dice_roll: 'Advanced Dice', wheel: 'Spin Wheel', tower: 'Tower Climb',
    crypto: 'Crypto Trade', crypto_trade: 'Crypto Trade', penalty: 'Penalty Kick',
    pen: 'Penalty Kick', coin_flip: 'Coin Flip', dice: 'Dice Roll',
    number: 'Lucky Number', color: 'Color Rush', high_low: 'High or Low'
  }

  let rows = []

  // Guests: read local session log
  if (U && U.isGuest) {
    ;(U.sessions || []).forEach(s => rows.push({
      icon: H_ICONS[s.game_type] || '🎮',
      name: s.game_name || H_NAMES[s.game_type] || s.game_type,
      sub: s.detail || (s.multiplier ? `×${parseFloat(s.multiplier).toFixed(2)}` : '—'),
      profit: (s.payout || 0) - (s.entry_fee || 0),
      result: s.result, fee: s.entry_fee || 0, payout: s.payout || 0, date: s.created_at
    }))
    rows.sort((a, b) => new Date(b.date) - new Date(a.date))
    rows = rows.slice(0, 80)
    renderHistoryRows(c, rows)
    return
  }

  try {
    const { data: sessions, error: se } = await SB.from('game_sessions').select('*').eq('player_id', U.id).order('created_at', { ascending: false }).limit(60)
    if (se) console.warn('game_sessions error:', se)
    if (sessions) sessions.forEach(s => rows.push({
      icon: H_ICONS[s.game_type] || '🎮',
      name: s.game_name || H_NAMES[s.game_type] || s.game_type,
      sub: s.detail || (s.multiplier ? `×${parseFloat(s.multiplier).toFixed(2)}` : '—'),
      profit: (s.payout || 0) - (s.entry_fee || 0),
      result: s.result, fee: s.entry_fee || 0, payout: s.payout || 0, date: s.created_at
    }))
    const { data: bets, error: be } = await SB.from('bets').select('*').eq('player_id', U.id).order('created_at', { ascending: false }).limit(30)
    if (be) console.warn('bets error:', be)
    if (bets) bets.forEach(b => rows.push({
      icon: H_ICONS[b.game_type] || '🎰',
      name: H_NAMES[b.game_type] || b.game_type || 'Game',
      sub: `Picked: ${b.chosen_option || '—'} · Result: ${b.winning_option || '—'}`,
      profit: (b.payout || 0) - (b.amount || 0),
      result: b.result, fee: b.amount || 0, payout: b.payout || 0, date: b.created_at
    }))
  } catch (e) { console.error('loadHistory error:', e) }

  rows.sort((a, b) => new Date(b.date) - new Date(a.date))
  rows = rows.slice(0, 80)
  renderHistoryRows(c, rows)
}

function renderHistoryRows(c, rows) {
  if (!rows.length) {
    c.innerHTML = '<div class="empty"><div class="ei">🎮</div><p>No games yet. Start playing!</p></div>'
    return
  }
  c.innerHTML = rows.map(r => {
    const isWin = r.result === 'win', isOk = r.result === 'ok'
    const cls = isWin || isOk ? 'win' : 'loss'
    const sign = isWin || isOk ? '+' : '-'
    const amt = isWin || isOk ? r.profit : r.fee
    return `<div class="hi">
      <div style="display:flex;align-items:center;gap:9px">
        <div style="font-size:21px;flex-shrink:0">${r.icon}</div>
        <div><div class="hi-name">${esc(r.name)}</div><div class="hi-sub">${esc(r.sub)}</div></div>
      </div>
      <div style="text-align:right">
        <div class="ha ${cls}">${sign}${fmt(Math.abs(amt))} 🪙</div>
        <div class="hdate">${fd(r.date)}</div>
      </div>
    </div>`
  }).join('')
}

// ── LEADERBOARD (registered players only — guests are never in profiles) ──
async function loadLB() {
  const c = g('ll')
  if (!c) return
  const guestNote = U && U.isGuest
    ? `<div class="empty" style="padding:18px 0 6px"><p style="font-size:12.5px">⚡ You're playing as <b>${esc(U.username)}</b> (guest). <a href="#" onclick="openAuth('signup');return false" style="color:var(--accent-2);font-weight:800">Create a free account</a> to appear here and keep your progress forever.</p></div>`
    : ''
  try {
    const { data } = await SB.from('profiles').select('username,balance,total_wins,total_bets').order('balance', { ascending: false }).limit(20)
    const med = ['🥇', '🥈', '🥉'], rk = i => i === 0 ? 'r1' : i === 1 ? 'r2' : i === 2 ? 'r3' : ''
    const rows = (!data || !data.length)
      ? '<div class="empty"><div class="ei">🏆</div><p>No players yet — be the first!</p></div>'
      : data.map((p, i) => `
        <div class="lbi"><div class="lbr ${rk(i)}">${med[i] || (i + 1)}</div>
        <div class="lbav">${esc(ini(p.username))}</div>
        <div class="lbn">${esc(p.username)}${p.username === U?.username ? ' <span style="font-size:9px;color:var(--muted)">(you)</span>' : ''}<div class="lb-sub">${fmt(p.total_wins)} wins · ${fmt(p.total_bets)} games</div></div>
        <div class="lbb">${fmt(p.balance)} 🪙</div></div>`).join('')
    c.innerHTML = guestNote + rows
  } catch (e) {
    c.innerHTML = guestNote + '<div class="empty"><div class="ei">⚠️</div><p>Leaderboard unavailable.</p></div>'
  }
}
