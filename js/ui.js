/* ═══ UI — router, modals, renderers ═══ */

// ── ROUTER ──
function sp(pg, btn) {
  document.querySelectorAll('.pg').forEach(p => p.classList.remove('on'))
  document.querySelectorAll('.nb').forEach(b => b.classList.remove('on'))
  const el = g('pg-' + pg)
  if (el) el.classList.add('on')
  if (btn) btn.classList.add('on')
  if (pg === 'history') loadHistory()
  if (pg === 'lb') loadLB()
  if (pg === 'profile') { rui(); renderEngagement() }
}

// ── MODALS ──
function openModal(id) { resetModal(id); g(id + '-ov').classList.add('on') }
function closeModal(id) {
  const gameMap = {
    rocket: () => { if (RocketTimer) { clearInterval(RocketTimer); RocketTimer = null } RocketActive = false },
    bull: () => { if (BullAnimFrame) { cancelAnimationFrame(BullAnimFrame); BullAnimFrame = null } BullActive = false },
    crypto: () => { if (CryptoInt) { clearInterval(CryptoInt); CryptoInt = null } CryptoActive = false },
    mine: () => { MineActive = false }, ab: () => { AbActive = false; AbDealing = false },
    tower: () => { TwActive = false }, wheel: () => { WheelSpinning = false }, plinko: () => { PlinkoActive = false }
  }
  if (gameMap[id]) gameMap[id]()
  g(id + '-ov').classList.remove('on'); rui()
}
function resetModal(id) {
  const s = g(id + '-setup') || g(id + '-setup-area'), gm = g(id + '-game'), r = g(id + '-result')
  if (s) s.style.display = 'block'
  if (gm) gm.style.display = 'none'
  if (r) { r.style.display = 'none'; r.innerHTML = '' }
}

function stopTimers() {
  if (RocketTimer) { clearInterval(RocketTimer); RocketTimer = null }
  if (BullAnimFrame) { cancelAnimationFrame(BullAnimFrame); BullAnimFrame = null }
  if (CryptoInt) { clearInterval(CryptoInt); CryptoInt = null }
  RocketActive = false; BullActive = false; MineActive = false; AbActive = false
  PlinkoActive = false; CryptoActive = false; TwActive = false; AbDealing = false; WheelSpinning = false
}

// ── MAIN RENDER ──
function rui() {
  if (!U) return
  const b = fmt(U.balance), bn = parseFloat(U.balance), wag = parseFloat(U.total_wagered || 0)
  // topbar
  const bd = g('bd'); if (bd) bd.textContent = b
  const tbu = g('tbu'); if (tbu) tbu.textContent = U.username
  const tulv = g('tulv'); if (tulv && typeof Engagement !== 'undefined') {
    const { level } = Engagement.levelInfo()
    tulv.textContent = `Lv ${level}`
  }
  const tapa = g('tapa'); if (tapa) tapa.textContent = ini(U.username)
  // guest banner
  const gb = g('guest-banner'); if (gb) gb.style.display = U.isGuest ? 'flex' : 'none'
  const gbn = g('gb-name'); if (gbn) gbn.textContent = U.username
  // home stats
  const sb = g('sb'); if (sb) sb.textContent = b
  const sw = g('sw'); if (sw) sw.textContent = fmt(U.total_wins)
  const ss = g('ss'); if (ss) ss.textContent = (U.login_streak || 0) + '🔥'
  const sg = g('sg'); if (sg) sg.textContent = fmt(U.total_bets)
  // profile
  const pfa = g('pfa'); if (pfa) pfa.textContent = ini(U.username)
  const pfn = g('pfn'); if (pfn) pfn.textContent = U.username
  const pfi = g('pfi'); if (pfi) pfi.textContent = `ID: ${String(U.id).slice(0, 8).toUpperCase()}`
  const pfb = g('pfb'); if (pfb) pfb.textContent = `${b} 🪙`
  const pp1 = g('pp1'); if (pp1) pp1.textContent = fmt(U.total_bets)
  const pp2 = g('pp2'); if (pp2) pp2.textContent = fmt(U.total_wins)
  const pp3 = g('pp3'); if (pp3) pp3.textContent = U.total_bets > 0 ? Math.round((U.total_wins / U.total_bets) * 100) + '%' : '0%'
  const ph = g('phone-input'); if (ph && document.activeElement !== ph) ph.value = U.phone_number || ''
  const buyHint = g('buy-hint'); if (buyHint) buyHint.style.display = U.isGuest ? 'block' : 'none'
  renderTiers(bn, wag, U.redeem_tier || 0)
}

function renderTiers(bn, wag, tier) {
  const c = g('tiers-ct'); if (!c) return
  c.innerHTML = TIERS.map(t => {
    const done = tier >= t.id, active = tier === t.id - 1 || (t.id === 1 && tier === 0), locked = tier < t.id - 1
    const bp = Math.min(100, (bn / t.balReq) * 100), wp = Math.min(100, (wag / t.wagReq) * 100), op = Math.min(100, (bp + wp) / 2)
    const can = bn >= t.balReq && wag >= t.wagReq && active
    return `<div class="tier-row ${done ? 'done' : active ? 'active' : ''}">
      <div class="tier-ico">${t.icon}</div>
      <div style="flex:1"><div class="tier-name">${t.name}${done ? ' ✅' : ''}</div><div class="tier-desc">${t.desc}</div>
      ${!done ? `<div class="tier-pb"><div class="tier-pf" style="width:${op}%"></div></div>` : ''}</div>
      <div style="text-align:right;display:flex;flex-direction:column;align-items:flex-end;gap:5px">
        <div class="tier-rew">${t.reward}</div>
        ${done ? `<span style="font-size:10px;color:var(--win)">✅ Done</span>` : can ? `<button class="btn-tier" onclick="redeemTier(${t.id})">Redeem</button>` : `<span style="font-size:10px;color:var(--muted)">${locked ? '🔒' : bn >= t.balReq ? `Wager ${fmt(t.wagReq - wag)} more` : `Need ${fmt(t.balReq - bn)}`}</span>`}
      </div>
    </div>`
  }).join('')
}

// ── ENGAGEMENT RENDER ──
function renderEngagement() {
  if (typeof Engagement === 'undefined' || !U) return
  Engagement.init()
  // quests on home
  const qc = g('quests-ct')
  if (qc) {
    const qs = Engagement.questList()
    qc.innerHTML = qs.map(q => {
      const pct = Math.min(100, Math.round((q.progress / q.target) * 100))
      const cls = q.claimed ? 'done' : (q.done ? 'claimable' : '')
      const state = q.claimed ? '✅' : q.done ? `🎁 Claim +${q.reward}` : `${q.progress}/${q.target}`
      return `<div class="quest ${cls}">
        <div class="q-ico">${q.icon}</div>
        <div class="q-body"><div class="q-name">${q.name}</div><div class="q-desc">${q.desc}${U.isGuest ? ' · saved locally' : ''}</div>
        <div class="q-bar"><div class="q-fill" style="width:${pct}%"></div></div></div>
        <div class="q-rw">${state}</div></div>`
    }).join('')
  }
  // level + xp on profile
  const { level, into, need } = Engagement.levelInfo()
  const plv = g('plv'); if (plv) plv.textContent = `Level ${level}`
  const pxp = g('pxp'); if (pxp) pxp.textContent = `${into}/${need} XP`
  const pxb = g('pxb'); if (pxb) pxb.style.width = Math.min(100, (into / need) * 100) + '%'
  // achievements wall on profile
  const ac = g('ach-ct')
  if (ac) {
    const unlocked = new Set(Engagement.eng.achievements)
    ac.innerHTML = Engagement.allAch().map(a => {
      const un = unlocked.has(a.id)
      return `<div class="ach ${un ? 'unlocked' : 'locked'}">
        <div class="a-ico">${un ? a.icon : '🔒'}</div>
        <div class="a-name">${a.name}</div>
        <div class="a-desc">${a.desc}</div>
        ${a.reward ? `<div class="a-rw">+${a.reward}🪙</div>` : ''}</div>`
    }).join('')
  }
  renderFreeClaim()
}

// ── HIDDEN FREE-TOKEN PANEL (tap avatar 5× to reveal) ──
let _secretTaps = 0, _secretTimer = null
function secretTap() {
  _secretTaps++
  clearTimeout(_secretTimer)
  _secretTimer = setTimeout(() => { _secretTaps = 0 }, 2000)
  if (_secretTaps >= 5) {
    _secretTaps = 0
    const p = g('free-claim-panel')
    if (p) { p.style.display = p.style.display === 'none' ? 'block' : 'none'; renderFreeClaim() }
  }
}
function renderFreeClaim() {
  const p = g('free-claim-panel'); if (!p) return
  const st = freeClaimStatus()
  const pct = Math.round(st.claimed / FREE_WEEKLY_CAP * 100)
  g('fc-status').innerHTML =
    `Weekly free tokens: <b style="color:var(--win)">${fmt(st.remaining)}</b> remaining of ${fmt(FREE_WEEKLY_CAP)}` +
    `<div style="height:6px;background:var(--inset);border-radius:99px;margin:8px 0;overflow:hidden">` +
    `<div style="height:100%;width:${pct}%;background:var(--win-grad);border-radius:99px"></div></div>` +
    `<div style="font-size:11px;color:var(--muted)">Resets every Monday · ${pct}% used</div>`
  const btn = g('fc-btn')
  btn.disabled = st.remaining <= 0
  btn.textContent = st.remaining <= 0 ? 'Limit reached' : `Claim +${Math.min(FREE_CLAIM_STEP, st.remaining)} tokens`
}

// ── GAMES GRID ──
function rg() {
  const specials =
    '<div class="gc ab" onclick="openModal(\'ab\')"><div class="gc-top"></div><div class="ge"><div>🃏</div><div class="hot-tag">HOT</div></div><div class="gn">Andar Bahar</div><div class="gd">Classic Indian card game. Pick the winning side!</div><div class="gpills"><span class="gpill win-high">x1.92 payout</span><span class="gpill odds">50/50 odds</span></div></div>' +
    '<div class="gc mine" onclick="openModal(\'mine\')"><div class="gc-top"></div><div class="ge"><div>💣</div></div><div class="gn">Minesweeper</div><div class="gd">Reveal safe tiles, avoid mines, cash out when ahead!</div><div class="gpills"><span class="gpill win-mega">up to x48</span><span class="gpill info">3/5/7 mines</span></div></div>' +
    '<div class="gc rocket" onclick="openModal(\'rocket\')"><div class="gc-top"></div><div class="ge"><div>🚀</div><div class="hot-tag">HOT</div></div><div class="gn">Rocket Crash</div><div class="gd">Watch the multiplier climb. Eject before the crash!</div><div class="gpills"><span class="gpill win-mega">1x - ∞</span><span class="gpill info">Auto-eject</span></div></div>' +
    '<div class="gc bull" onclick="openModal(\'bull\')"><div class="gc-top"></div><div class="ge"><div>🎯</div><div class="new-tag">NEW</div></div><div class="gn">Bullseye Archery</div><div class="gd">Time 5 arrows perfectly. Wind & power challenge!</div><div class="gpills"><span class="gpill win-high">up to x2.4</span><span class="gpill odds">Timing skill</span></div></div>' +
    '<div class="gc crypto" onclick="openCrypto()"><div class="gc-top"></div><div class="ge"><div>📈</div><div class="new-tag">NEW</div></div><div class="gn">Crypto Trade</div><div class="gd">Predict the live BTC chart movement. UP or DOWN!</div><div class="gpills"><span class="gpill win-high">x1.9 payout</span><span class="gpill info">10s Trade</span></div></div>' +
    '<div class="gc tower" onclick="openTower()"><div class="gc-top"></div><div class="ge"><div>🧗</div><div class="new-tag">NEW</div></div><div class="gn">Tower Climb</div><div class="gd">Climb the tower safely. Avoid the falling boulders!</div><div class="gpills"><span class="gpill win-mega">up to x38</span><span class="gpill odds">Mines variant</span></div></div>' +
    '<div class="gc pen" onclick="openModal(\'pen\')"><div class="gc-top"></div><div class="ge"><div>⚽</div><div class="new-tag">NEW</div></div><div class="gn">Penalty Kick</div><div class="gd">Outsmart the goalie! Pick a corner to shoot.</div><div class="gpills"><span class="gpill win-high">x1.9 payout</span></div></div>' +
    '<div class="gc plinko" onclick="openPlinko()"><div class="gc-top"></div><div class="ge"><div>🎳</div><div class="hot-tag">HOT</div></div><div class="gn">Plinko</div><div class="gd">Drop the ball through pegs and land on a multiplier!</div><div class="gpills"><span class="gpill mixed">x0.2 - x29</span><span class="gpill info">3 risk levels</span></div></div>' +
    '<div class="gc dice" onclick="openAdice()"><div class="gc-top"></div><div class="ge"><div>🎲</div><div class="new-tag">NEW</div></div><div class="gn">Advanced Dice</div><div class="gd">Pick Over/Under any target. Higher risk = higher reward!</div><div class="gpills"><span class="gpill odds">2% - 98% chance</span><span class="gpill info">Custom odds</span></div></div>' +
    '<div class="gc wheel" onclick="openWheel()"><div class="gc-top"></div><div class="ge"><div>🎡</div><div class="hot-tag">HOT</div></div><div class="gn">Spin Wheel</div><div class="gd">Spin the wheel for multiplied rewards. 54 segments!</div><div class="gpills"><span class="gpill mixed">x0.0 - x50</span><span class="gpill info">54 segments</span></div></div>'

  const hg = g('hg'), ag = g('ag')
  if (hg) hg.innerHTML = specials
  if (ag) ag.innerHTML = specials

  try {
    const GAME_ICONS = { coin_flip: '🪙', dice: '🎲', number: '🔢', color: '🎨', high_low: '🃏' }
    const stdCards = EVS.filter(ev => ev && ev.options && ev.options.length).map(ev => {
      const optsTags = ev.options.map(o => `<span class="gpill ${o.multiplier >= 3 ? 'win-mega' : 'win-high'}">${esc(o.label)} x${parseFloat(o.multiplier).toFixed(2)}</span>`).join('')
      return '<div class="gc std" onclick="openStd(\'' + ev.id + '\')"><div class="gc-top"></div><div class="ge"><div>' + (GAME_ICONS[ev.category] || '🎰') + '</div></div><div class="gn">' + esc(ev.title) + '</div><div class="gd">' + esc(ev.description || 'Pick a winning option!') + '</div><div class="gpills">' + optsTags + '</div></div>'
    }).join('')
    if (stdCards) { if (hg) hg.innerHTML += stdCards; if (ag) ag.innerHTML += stdCards }
  } catch (e) { console.warn('stdCards render error', e) }
}

// ── BOOT ──
async function boot() {
  g('app').style.display = 'block'
  checkDailyBonus(); rui(); rg(); loadLiveFeed(); renderEngagement()
  // persist merged/local engagement state to profile columns (registered only)
  if (U && !U.isGuest && typeof Engagement !== 'undefined') Engagement.mirrorProfile()
  try {
    const { data } = await SB.from('bet_events').select('*').eq('is_active', true)
    if (data && data.length) { EVS = data; rg() }
  } catch (e) { }
}
