/* ═══ CORE — utils, shared state, guest persistence ═══ */

// ── USER STATE ──
// U is either a guest object or a Supabase profile row (with isGuest=false)
let U = null
let EVS = []

// ── GAME STATE (shared across game modules) ──
// Andar Bahar
let AbSide = null, AbJoker = null, AbDeck = [], AbAndar = [], AbBahar = [], AbFee = 0, AbActive = false, AbDealing = false
// Minesweeper
let MineGrid = [], MineRev = [], MineCnt = 3, MineBet = 0, MineMult = 1, MineRevs = 0, MineActive = false
// Rocket Crash
let RocketMult = 1, RocketCrashAt = 0, RocketTimer = null, RocketActive = false, RocketBet = 0, RocketAutoAt = 0, RocketHist = []
// Bullseye
let BullScore = 0, BullArrows = 5, BullFee = 0, BullActive = false, BullWindPos = 0, BullPower = 0, BullWindDir = 1, BullPowerDir = 1, BullAnimFrame = null, bullHits = []
// Plinko
let PlinkoActive = false, PlinkoRisk = 'low'
// Advanced Dice
let DiceDir = 'over', DiceTarget = 50
// Spin Wheel
let WheelSpinning = false, WheelAngle = 0
// Standard bet
let CE = null, SO = null
// Crypto Trade
let CryptoFee = 0, CryptoDir = '', CryptoActive = false, CryptoInt = null, CryptoPts = [], CryptoStartPrice = 64250, CryptoCurPrice = 64250
// Penalty Kick
let PenFee = 0
// Tower Climb
let TwFee = 0, TwDiff = 'easy', TwActive = false, TwRow = 0, TwMult = 1.0, TwMults = []

// ── UTILS ──
const g = id => document.getElementById(id)
const fmt = n => Number(n).toLocaleString()
const fd = d => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const ini = s => s ? s[0].toUpperCase() : '?'
const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a
const rndF = (a, b) => Math.random() * (b - a) + a
function esc(s) { const d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML }
function delay(ms) { return new Promise(r => setTimeout(r, ms)) }

function toast(msg, t = 's') {
  const el = g('toast')
  if (!el) return
  el.textContent = msg
  el.className = `on ${t}`
  clearTimeout(el._t)
  el._t = setTimeout(() => { el.className = '' }, 3000)
}
function serr(msg) { const e = g('aerr'); if (!e) return; e.textContent = msg; e.classList.add('on'); setTimeout(() => e.classList.remove('on'), 4500) }

function sha256(str) {
  function rightRotate(value, amount) { return (value >>> amount) | (value << (32 - amount)) }
  const mathPow = Math.pow
  const maxWord = mathPow(2, 32)
  let result = '', words = []
  const asciiBitLength = str.length * 8
  let hash = []
  let k = []
  let primeCounter = 0
  const isComposite = {}
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = candidate * candidate; i < 313; i += candidate) isComposite[i] = true
      hash[primeCounter] = mathPow(candidate, 0.5) * maxWord | 0
      k[primeCounter++] = mathPow(candidate, 1 / 3) * maxWord | 0
    }
  }
  str += '\x80'
  while (str.length % 64 - 56) str += '\x00'
  for (let i = 0; i < str.length; i++) {
    const j = str.charCodeAt(i)
    if (j >> 8) return ''
    words[i >> 2] |= j << ((3 - i) % 4 * 8)
  }
  words[words.length] = ((asciiBitLength / maxWord) | 0)
  words[words.length] = (asciiBitLength | 0)
  for (let j = 0; j < words.length;) {
    const w = words.slice(j, j += 16)
    const oldHash = [...hash]
    for (let i = 0; i < 64; i++) {
      const i2 = i < 16 ? w[i] : (
        (rightRotate(w[i - 2], 17) ^ rightRotate(w[i - 2], 19) ^ (w[i - 2] >>> 10)) + w[i - 7] +
        (rightRotate(w[i - 15], 7) ^ rightRotate(w[i - 15], 18) ^ (w[i - 15] >>> 3)) + w[i - 16]
      ) | 0
      if (i >= 16) w[i] = i2
      const temp1 = (hash[7] + (rightRotate(hash[4], 6) ^ rightRotate(hash[4], 11) ^ rightRotate(hash[4], 25)) +
        ((hash[4] & hash[5]) ^ (~hash[4] & hash[6])) + k[i] + i2) | 0
      const temp2 = ((rightRotate(hash[0], 2) ^ rightRotate(hash[0], 13) ^ rightRotate(hash[0], 22)) +
        ((hash[0] & hash[1]) ^ (hash[0] & hash[2]) ^ (hash[1] & hash[2]))) | 0
      hash = [temp1 + temp2, hash[0], hash[1], hash[2], (hash[3] + temp1) | 0, hash[4], hash[5], hash[6]]
    }
    for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0
  }
  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255
      result += ((b < 16) ? '0' : '') + b.toString(16)
    }
  }
  return result
}
async function hashPwd(p) {
  try {
    if (window.crypto && window.crypto.subtle) {
      const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(p + 'bh_v1_salt'))
      return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join('')
    }
  } catch (e) { }
  return sha256(p + 'bh_v1_salt')
}

// ── GUEST PERSISTENCE ──
const GUEST_KEY = 'sattex_guest'
const ENG_PREFIX = 'sattex_eng:'

function defaultGuest(name) {
  const today = new Date().toISOString().slice(0, 10)
  return {
    isGuest: true,
    id: 'guest_' + Math.random().toString(36).slice(2, 10),
    username: name,
    balance: 500, total_bets: 0, total_wins: 0, total_wagered: 0,
    redeem_tier: 0, phone_number: '',
    free_week: '', free_claimed: 0,
    login_streak: 1, last_login_date: today,
    skill_rating: 1000,
    created_at: new Date().toISOString(),
    sessions: [],
  }
}

function saveGuest() {
  if (!U || !U.isGuest) return
  try { localStorage.setItem(GUEST_KEY, JSON.stringify(U)) } catch (e) { }
}

function loadGuest() {
  try {
    const raw = localStorage.getItem(GUEST_KEY)
    if (!raw) return null
    const u = JSON.parse(raw)
    if (!u || !u.id || !u.username) return null
    u.isGuest = true
    u.sessions = Array.isArray(u.sessions) ? u.sessions : []
    return u
  } catch (e) { return null }
}

function clearGuest() { localStorage.removeItem(GUEST_KEY) }

// Engagement state (XP, level, achievements, quests) — local-first for everyone,
// mirrored to profile columns for registered users when available.
function engKey() { return ENG_PREFIX + (U ? (U.isGuest ? 'guest' : U.id) : 'anon') }
function loadEng() {
  try {
    const raw = localStorage.getItem(engKey())
    return raw ? JSON.parse(raw) : null
  } catch (e) { return null }
}
function saveEng(eng) {
  if (!U) return
  try { localStorage.setItem(engKey(), JSON.stringify(eng)) } catch (e) { }
}
function defaultEng() {
  return {
    xp: 0, level: 1,
    achievements: [],
    questDay: '', quests: {},
    stats: { biggestWin: 0, biggestMult: 0, gamesToday: 0, lastPlayDate: '' },
  }
}
function getEng() {
  const e = loadEng() || defaultEng()
  // migrate/normalize
  e.achievements = Array.isArray(e.achievements) ? e.achievements : []
  e.quests = e.quests && typeof e.quests === 'object' ? e.quests : {}
  e.stats = e.stats || defaultEng().stats
  return e
}
function setEng(e) { saveEng(e); if (typeof Engagement !== 'undefined' && Engagement.afterEngUpdate) Engagement.afterEngUpdate() }

function setF(game, n) { g(game + '-fee').value = n; document.querySelectorAll(`#${game}-ov .qa`).forEach(b => b.classList.toggle('on', parseInt(b.textContent) === n)) }
