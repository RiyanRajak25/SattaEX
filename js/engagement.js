/* ═══ ENGAGEMENT — XP, levels, quests, achievements, celebrations ═══ */

// ── XP / LEVELS ──
const XP_PER_LEVEL_BASE = 100, XP_PER_LEVEL_STEP = 60
function xpNeedForLevel(lv) { return XP_PER_LEVEL_BASE + (lv - 1) * XP_PER_LEVEL_STEP }
function levelFromXp(xp) {
  let lv = 1, need = xpNeedForLevel(1), acc = 0
  while (xp >= acc + need && lv < 99) { acc += need; lv++; need = xpNeedForLevel(lv) }
  return { level: lv, into: xp - acc, need }
}

// ── QUEST DEFINITIONS (rotated daily) ──
const QUEST_POOL = [
  { id: 'q_play5', icon: '🎮', name: 'Marathon', desc: 'Play 5 games today', target: 5, metric: 'games', reward: 60 },
  { id: 'q_play10', icon: '🔥', name: 'Grinder', desc: 'Play 10 games today', target: 10, metric: 'games', reward: 120 },
  { id: 'q_win3', icon: '🏆', name: 'On Fire', desc: 'Win 3 games today', target: 3, metric: 'wins', reward: 80 },
  { id: 'q_wager500', icon: '💰', name: 'High Roller', desc: 'Wager 500 tokens today', target: 500, metric: 'wagered', reward: 70 },
  { id: 'q_wager2000', icon: '💎', name: 'Whale Watch', desc: 'Wager 2,000 tokens today', target: 2000, metric: 'wagered', reward: 150 },
  { id: 'q_mines', icon: '💣', name: 'Demolitionist', desc: 'Win a Minesweeper round today', target: 1, metric: 'win_minesweeper', reward: 90 },
  { id: 'q_rocket', icon: '🚀', name: 'Escape Artist', desc: 'Eject at ×3+ in Rocket today', target: 1, metric: 'rocket_3x', reward: 90 },
  { id: 'q_ab', icon: '🃏', name: 'Card Shark', desc: 'Win an Andar Bahar round today', target: 1, metric: 'win_andar_bahar', reward: 80 },
  { id: 'q_bull', icon: '🎯', name: 'Sharpshooter', desc: 'Score 300+ in Bullseye today', target: 1, metric: 'bull_300', reward: 90 },
]
function todaysQuests() {
  const day = new Date().toISOString().slice(0, 10)
  const seed = parseInt(day.replace(/-/g, ''), 10)
  const picks = []
  // deterministic rotation: pick 3 by seed
  for (let i = 0; picks.length < 3 && i < QUEST_POOL.length * 2; i++) {
    const q = QUEST_POOL[(seed + i * 3) % QUEST_POOL.length]
    if (!picks.find(p => p.id === q.id)) picks.push(q)
  }
  return picks
}

// ── ACHIEVEMENTS ──
const ACHIEVEMENTS = [
  { id: 'first_win', icon: '🎉', name: 'First Blood', desc: 'Win your first game', reward: 50, xp: 50 },
  { id: 'wins_10', icon: '🔥', name: 'Warming Up', desc: 'Win 10 games total', reward: 0, xp: 100 },
  { id: 'wins_50', icon: '⚡', name: 'Unstoppable', desc: 'Win 50 games total', reward: 200, xp: 300 },
  { id: 'high_roller', icon: '🤑', name: 'High Roller', desc: 'Place a 1,000+ token bet', reward: 0, xp: 120 },
  { id: 'big_win', icon: '💰', name: 'Big Score', desc: 'Win 5,000+ tokens in one round', reward: 300, xp: 250 },
  { id: 'mega_win', icon: '🏆', name: 'Mega Winner', desc: 'Win 20,000+ tokens in one round', reward: 1000, xp: 600 },
  { id: 'mult_5', icon: '📈', name: '5× Club', desc: 'Win at 5× multiplier or higher', reward: 0, xp: 150 },
  { id: 'streak_3', icon: '📅', name: 'Dedicated', desc: 'Reach a 3-day login streak', reward: 0, xp: 80 },
  { id: 'streak_7', icon: '👑', name: 'Weekly Devotee', desc: 'Reach a 7-day login streak', reward: 200, xp: 250 },
  { id: 'tower_top', icon: '🧗', name: 'Summit', desc: 'Climb all 8 Tower rows', reward: 0, xp: 200 },
  { id: 'mines_pro', icon: '💣', name: 'Mine Dodger', desc: 'Reveal 10+ safe tiles in Mines', reward: 0, xp: 150 },
  { id: 'bull_ace', icon: '🎯', name: 'Bullseye Ace', desc: 'Score 400+ in Bullseye', reward: 0, xp: 150 },
  { id: 'rich_10k', icon: '💎', name: 'Tycoon', desc: 'Hold 10,000+ tokens at once', reward: 0, xp: 200 },
  { id: 'rich_50k', icon: '👑', name: 'Tycoon Elite', desc: 'Hold 50,000+ tokens at once', reward: 500, xp: 500 },
  { id: 'games_100', icon: '🎮', name: 'Veteran', desc: 'Play 100 games total', reward: 0, xp: 300 },
]

// ── CELEBRATIONS ──
function burstConfetti(pieces = 90) {
  let cv = g('confetti')
  if (!cv) {
    cv = document.createElement('canvas')
    cv.id = 'confetti'
    document.body.appendChild(cv)
  }
  cv.width = innerWidth; cv.height = innerHeight
  const ctx = cv.getContext('2d')
  const colors = ['#5e8dff', '#22d3ee', '#2ee6a8', '#ffc94d', '#a78bfa', '#ff4d6d']
  const parts = Array.from({ length: pieces }, () => ({
    x: innerWidth / 2 + rndF(-80, 80), y: innerHeight * 0.35,
    vx: rndF(-4, 4), vy: rndF(-11, -4),
    s: rndF(5, 11), c: colors[rnd(0, colors.length - 1)],
    r: rndF(0, Math.PI), vr: rndF(-.25, .25), life: 1
  }))
  let frames = 0
  (function tick() {
    ctx.clearRect(0, 0, cv.width, cv.height)
    parts.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.vy += .28; p.r += p.vr; p.life -= .008
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r)
      ctx.globalAlpha = Math.max(0, p.life)
      ctx.fillStyle = p.c
      ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2)
      ctx.restore()
    })
    if (++frames < 130) requestAnimationFrame(tick)
    else ctx.clearRect(0, 0, cv.width, cv.height)
  })()
}

function showFx(icon, title, sub, gold = true) {
  let ov = g('fx-overlay')
  if (!ov) {
    ov = document.createElement('div')
    ov.id = 'fx-overlay'
    ov.innerHTML = `<div class="fx-card"><div class="fx-ico" id="fx-ico"></div><div class="fx-title" id="fx-title"></div><div class="fx-sub" id="fx-sub"></div></div>`
    document.body.appendChild(ov)
    ov.addEventListener('click', () => ov.classList.remove('on'))
  }
  g('fx-ico').textContent = icon
  g('fx-title').textContent = title
  g('fx-sub').textContent = sub
  ov.classList.add('on')
  setTimeout(() => ov.classList.remove('on'), 4200)
}

function bumpBalance() {
  const el = document.querySelector('.tbal')
  if (!el) return
  el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump')
}

// ── MAIN HOOK: called by finishGame / settleStakeRound after every round ──
const Engagement = {
  eng: null,

  init() {
    this.eng = getEng()
    // Registered users: if local eng is fresh but profile has server-side progress
    // (e.g. new device), seed from the profile columns.
    if (U && !U.isGuest && !(this.eng.xp > 0) && (U.xp > 0 || (U.achievements || []).length)) {
      this.eng.xp = U.xp || 0
      this.eng.level = U.level || 1
      this.eng.achievements = [...new Set([...(this.eng.achievements || []), ...(U.achievements || [])])]
      const q = U.quests
      if (q && q.items && typeof q.items === 'object') { this.eng.questDay = q.day || this.eng.questDay; this.eng.quests = q.items }
      setEng(this.eng)
    }
    this.ensureQuests(); this.checkStaticAch()
  },

  ensureQuests() {
    const e = this.eng, today = new Date().toISOString().slice(0, 10)
    if (e.questDay !== today) {
      e.questDay = today
      e.quests = {}
      todaysQuests().forEach(q => { e.quests[q.id] = { progress: 0, done: false, claimed: false } })
      setEng(e)
    }
  },

  // Called after any balance/profile change
  afterEngUpdate() { if (this.eng) setEng(this.eng) },

  onBonusClaimed(bonus) {
    const e = this.eng
    const streak = U.login_streak || 0
    this.evaluate(e => {
      if (streak >= 3) e._hit('streak_3')
      if (streak >= 7) e._hit('streak_7')
    })
    burstConfetti(60)
  },

  onGameEnd({ gameType, gameName, fee, payout, result, detail }) {
    if (!this.eng) this.init()
    const e = this.eng
    const won = result === 'win', profit = payout - fee
    const mult = fee > 0 ? payout / fee : 0
    const today = new Date().toISOString().slice(0, 10)

    // XP: wagered tokens + win bonus
    let xpGain = Math.max(1, Math.floor(fee * 0.5)) + (won ? Math.max(2, Math.floor(profit * 0.15)) : 0)
    if (result === 'ok') xpGain = Math.max(1, Math.floor(fee * 0.4))

    const oldLevel = levelFromXp(e.xp).level
    e.xp += xpGain
    const { level, into, need } = levelFromXp(e.xp)

    // daily counters
    if (e.stats.lastPlayDate !== today) { e.stats.lastPlayDate = today; e.stats.gamesToday = 0; e.stats.winsToday = 0; e.stats.wageredToday = 0 }
    e.stats.gamesToday = (e.stats.gamesToday || 0) + 1
    if (won) e.stats.winsToday = (e.stats.winsToday || 0) + 1
    e.stats.wageredToday = (e.stats.wageredToday || 0) + fee
    if (profit > (e.stats.biggestWin || 0)) e.stats.biggestWin = profit
    if (mult > (e.stats.biggestMult || 0)) e.stats.biggestMult = mult

    // quests progress
    const bump = (metric, amt = 1) => {
      Object.entries(e.quests).forEach(([id, q]) => {
        const def = QUEST_POOL.find(d => d.id === id)
        if (!def || q.done || def.metric !== metric) return
        q.progress = Math.min(def.target, q.progress + amt)
        if (q.progress >= def.target) { q.done = true; this.completeQuest(e, id, def) }
      })
    }
    bump('games'); bump('wins', won ? 1 : 0); bump('wagered', fee)
    if (won && gameType === 'minesweeper') bump('win_minesweeper')
    if (won && gameType === 'andar_bahar') bump('win_andar_bahar')
    if (gameType === 'rocket_crash' && mult >= 3) bump('rocket_3x')
    if (gameType === 'bullseye' && /Score:\s*(\d+)/.test(detail || '') && parseInt(RegExp.$1) >= 300) bump('bull_300')

    // achievements
    this.evaluate(e => {
      const totalWins = (U.total_wins || 0)
      if (won) e._hit('first_win')
      if (totalWins >= 10) e._hit('wins_10')
      if (totalWins >= 50) e._hit('wins_50')
      if (fee >= 1000) e._hit('high_roller')
      if (profit >= 5000) e._hit('big_win')
      if (profit >= 20000) e._hit('mega_win')
      if (won && mult >= 5) e._hit('mult_5')
      if (gameType === 'tower' && /row 8/i.test(detail || '')) e._hit('tower_top')
      if (gameType === 'minesweeper' && /safe tiles/.test(detail || '') && parseInt((detail.match(/(\d+) safe/) || [])[1] || 0) >= 10) e._hit('mines_pro')
      if (gameType === 'bullseye' && /Score:\s*(\d+)/.test(detail || '') && parseInt(RegExp.$1) >= 400) e._hit('bull_ace')
      if ((U.total_bets || 0) >= 100) e._hit('games_100')
      const bal = parseFloat(U.balance) || 0
      if (bal >= 10000) e._hit('rich_10k')
      if (bal >= 50000) e._hit('rich_50k')
    })

    setEng(e)
    this.mirrorProfile()

    // celebrations
    if (level > oldLevel) {
      const bonus = level * 25
      U.balance = parseFloat(U.balance) + bonus
      if (U.isGuest) saveGuest(); else dbUpdateProfile({ balance: U.balance })
      rui()
      showFx('🚀', `LEVEL ${level}!`, `You reached level ${level}! +${bonus} bonus tokens`, true)
      burstConfetti(140)
    } else if (won && profit >= 2000) {
      showFx('🎉', 'BIG WIN!', `+${fmt(profit)} tokens in ${gameName}!`, true)
      burstConfetti(120)
      bumpBalance()
    } else if (won) {
      burstConfetti(50)
      bumpBalance()
    } else if (!won && mult > 0 && mult < 1.2 && fee >= 100) {
      toast('😅 So close — run it back!', 'e')
    }
  },

  completeQuest(e, id, def) {
    const q = e.quests[id]
    if (!q || q.claimed) return
    q.claimed = true
    U.balance = parseFloat(U.balance) + def.reward
    if (U.isGuest) saveGuest(); else dbUpdateProfile({ balance: U.balance })
    rui(); bumpBalance()
    toast(`✅ Quest "${def.name}" complete! +${def.reward} tokens`, 'g')
    burstConfetti(60)
  },

  // evaluate(fn): fn receives eng with _hit helper
  evaluate(fn) {
    const e = this.eng
    const owned = new Set(e.achievements)
    e._hit = id => {
      const def = ACHIEVEMENTS.find(a => a.id === id)
      if (!def || owned.has(id)) return
      owned.add(id); e.achievements.push(id)
      e.xp += def.xp || 0
      if (def.reward) {
        U.balance = parseFloat(U.balance) + def.reward
        if (U.isGuest) saveGuest(); else dbUpdateProfile({ balance: U.balance })
        rui()
      }
      showFx(def.icon, def.name, `${def.desc}${def.reward ? ` — +${def.reward} tokens` : ''}`, true)
      burstConfetti(80)
    }
    try { fn(e) } finally { delete e._hit }
    this.checkStaticAch()
  },

  checkStaticAch() {
    if (!U) return
    const e = this.eng
    const owned = new Set(e.achievements)
    const newly = []
    const maybe = (id, cond) => { if (cond && !owned.has(id)) { owned.add(id); e.achievements.push(id); newly.push(ACHIEVEMENTS.find(a => a.id === id)) } }
    maybe('streak_3', (U.login_streak || 0) >= 3)
    maybe('streak_7', (U.login_streak || 0) >= 7)
    maybe('rich_10k', parseFloat(U.balance) >= 10000)
    maybe('rich_50k', parseFloat(U.balance) >= 50000)
    maybe('games_100', (U.total_bets || 0) >= 100)
    if (newly.length) { setEng(e); this.mirrorProfile() }
  },

  // Best-effort mirror to profile columns (requires migration 001)
  async mirrorProfile() {
    if (!U || U.isGuest) return
    const e = this.eng, { level } = levelFromXp(e.xp)
    try {
      await SB.from('profiles').update({
        xp: e.xp, level,
        achievements: e.achievements,
        quests: { day: e.questDay, items: e.quests }
      }).eq('id', U.id)
    } catch (err) { /* columns may not exist yet — local state still works */ }
  },

  // Merge a guest's engagement blob into the target user's key (on claim).
  // Called while U is still the guest, so we must pass the new user's id explicitly.
  adoptGuestEng(guestU, userId) {
    const gEngRaw = localStorage.getItem(ENG_PREFIX + 'guest')
    if (!gEngRaw) return
    try {
      const gEng = JSON.parse(gEngRaw)
      const key = ENG_PREFIX + (userId || 'anon')
      let cur = null
      try { cur = JSON.parse(localStorage.getItem(key) || 'null') } catch (e) { }
      if (!cur || typeof cur !== 'object') cur = defaultEng()
      // normalize in case defaults were skipped
      cur.achievements = Array.isArray(cur.achievements) ? cur.achievements : []
      cur.stats = cur.stats || {}
      cur.xp = (cur.xp || 0) + (gEng.xp || 0)
      cur.level = Math.max(cur.level || 1, gEng.level || 1)
      cur.achievements = [...new Set([...cur.achievements, ...(gEng.achievements || [])])]
      if (gEng.questDay) {
        // adopt guest quests only if target has none for today
        const today = new Date().toISOString().slice(0, 10)
        if (!cur.questDay || cur.questDay !== today) { cur.questDay = gEng.questDay; cur.quests = gEng.quests || {} }
      }
      const gs = gEng.stats || {}, cs = cur.stats || {}
      cur.stats = {
        biggestWin: Math.max(gs.biggestWin || 0, cs.biggestWin || 0),
        biggestMult: Math.max(gs.biggestMult || 0, cs.biggestMult || 0),
        gamesToday: cs.gamesToday || 0, lastPlayDate: cs.lastPlayDate || ''
      }
      localStorage.setItem(key, JSON.stringify(cur))
      this.eng = cur
      localStorage.removeItem(ENG_PREFIX + 'guest')
    } catch (e) { }
    void guestU
  },

  // UI helpers
  questList() {
    const e = this.eng
    return Object.entries(e.quests).map(([id, q]) => {
      const def = QUEST_POOL.find(d => d.id === id)
      if (!def) return null
      return { ...def, ...q }
    }).filter(Boolean)
  },
  unlockedAch() { return this.eng.achievements.map(id => ACHIEVEMENTS.find(a => a.id === id)).filter(Boolean) },
  allAch() { return ACHIEVEMENTS },
  levelInfo() { return levelFromXp(this.eng ? this.eng.xp : 0) }
}
