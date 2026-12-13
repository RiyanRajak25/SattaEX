/* ═══ AUTH — guest entry, Supabase Auth, claim/merge, legacy bridge ═══ */

// ── SPLASH / GUEST ENTRY ──
function showSplash() {
  const s = g('splash')
  if (s) s.classList.remove('gone')
  g('app').style.display = 'none'
  const inp = g('guest-name')
  if (inp) { inp.value = ''; setTimeout(() => inp.focus(), 60) }
}

function hideSplash() {
  const s = g('splash')
  if (s) s.classList.add('gone')
}

function guestName() {
  const v = (g('guest-name')?.value || '').trim()
  if (v.length < 2) { toast('Pick a name — at least 2 characters!', 'e'); return null }
  if (v.length > 16) { toast('Name too long — max 16 characters!', 'e'); return null }
  if (!/^[a-zA-Z0-9_ ]+$/.test(v)) { toast('Letters, numbers, spaces & _ only!', 'e'); return null }
  return v
}

function startAsGuest() {
  const name = guestName()
  if (!name) return
  const existing = loadGuest()
  // If a guest already exists under another name, keep their progress but rename
  if (existing) {
    existing.username = name
    U = existing
    saveGuest()
  } else {
    U = defaultGuest(name)
    saveGuest()
  }
  hideSplash()
  toast(`👋 Welcome, ${name}! 500 free tokens — go play!`, 'g')
  boot()
}

// ── AUTH MODAL ──
function openAuth(mode = 'login') {
  stab(mode === 'signup' ? 's' : 'l')
  g('auth-ov').classList.add('on')
  g('aerr').classList.remove('on')
}
function closeAuth() { g('auth-ov').classList.remove('on') }
function stab(t) {
  const e = g('aerr'); if (e) e.classList.remove('on')
  g('lf').style.display = t === 'l' ? 'block' : 'none'
  g('sf').style.display = t === 's' ? 'block' : 'none'
  g('tl').classList.toggle('on', t === 'l')
  g('ts').classList.toggle('on', t === 's')
}

// ── PROFILE LOOKUP / CREATION ──
// Registered profiles are linked to Supabase Auth via profiles.auth_id
async function profileForAuthUser(authUser) {
  // 1) direct link
  let { data } = await SB.from('profiles').select('*').eq('auth_id', authUser.id).maybeSingle()
  if (data) return data
  // 2) legacy row matched by username → link it
  const username = authUser.user_metadata?.username || authEmail(authUser.email || '').split('@')[0]
  const { data: legacy } = await SB.from('profiles').select('*').eq('username', username).maybeSingle()
  if (legacy) {
    await SB.from('profiles').update({ auth_id: authUser.id }).eq('id', legacy.id)
    legacy.auth_id = authUser.id
    return legacy
  }
  // 3) create fresh profile (500 welcome tokens)
  const today = new Date().toISOString().slice(0, 10)
  const { data: created, error } = await SB.from('profiles').insert({
    auth_id: authUser.id, username,
    balance: 500, total_bets: 0, total_wins: 0, total_wagered: 0,
    redeem_tier: 0, login_streak: 1, last_login_date: today,
    skill_rating: 1000, xp: 0, level: 1,
    achievements: [], quests: {}
  }).select().single()
  if (error) { console.warn('profile create', error); return null }
  return created
}

// Merge local guest progress into a registered profile (one-time claim)
async function claimGuestProgress(profile) {
  const guest = loadGuest()
  if (!guest) return profile
  const updates = {
    balance: parseFloat(guest.balance) || profile.balance,
    total_bets: (profile.total_bets || 0) + (guest.total_bets || 0),
    total_wins: (profile.total_wins || 0) + (guest.total_wins || 0),
    total_wagered: (profile.total_wagered || 0) + (guest.total_wagered || 0),
    redeem_tier: Math.max(profile.redeem_tier || 0, guest.redeem_tier || 0),
    phone_number: profile.phone_number || guest.phone_number || null,
  }
  // backfill guest session history
  if (Array.isArray(guest.sessions) && guest.sessions.length) {
    try {
      await SB.from('game_sessions').insert(guest.sessions.map(s => ({
        player_id: profile.id,
        game_type: s.game_type, game_name: s.game_name,
        entry_fee: s.entry_fee, skill_score: s.skill_score,
        max_possible_score: s.max_possible_score, score_pct: s.score_pct,
        multiplier: s.multiplier, payout: s.payout, result: s.result,
        duration_seconds: 0, detail: (s.detail || '') + ' [imported]'
      })))
    } catch (e) { console.warn('session import', e) }
  }
  try {
    const { data } = await SB.from('profiles').update(updates).eq('id', profile.id).select().single()
    // engagement (xp/level/achievements/quests) merges via the guest's localStorage
    // eng blob into the new user's key, then mirrors to profile columns
    if (typeof Engagement !== 'undefined') Engagement.adoptGuestEng(guest, profile.id)
    clearGuest()
    return data || { ...profile, ...updates }
  } catch (e) { console.warn('claim merge', e); return { ...profile, ...updates } }
}

// ── LOGIN (Supabase Auth, with legacy-hash migration bridge) ──
async function doLogin() {
  const u = g('lu').value.trim(), p = g('lp').value
  if (!u || !p) return serr('Enter username and password.')
  const btn = g('lbtn'); btn.disabled = true; btn.textContent = '…'
  try {
    // 1) Try Supabase Auth first
    const { data: authData, error: authErr } = await SB.auth.signInWithPassword({ email: authEmail(u), password: p })
    if (authData?.session) {
      const profile = await profileForAuthUser(authData.user)
      if (!profile) { serr('Account setup failed — try again.'); return }
      if (profile.is_banned) { await SB.auth.signOut(); serr('Your account has been suspended.'); return }
      U = await claimGuestProgress(profile)
      U.isGuest = false
      closeAuth(); hideSplash()
      toast(`👋 Welcome back, ${U.username}!`, 'g')
      boot()
      return
    }
    // 2) Legacy bridge: verify old SHA-256 hash, then migrate to Supabase Auth
    const hash = await hashPwd(p)
    const { data: legacy } = await SB.from('profiles').select('*').eq('username', u).eq('password_hash', hash).maybeSingle()
    if (!legacy) { serr('Wrong username or password.'); return }
    if (legacy.is_banned) { serr('Your account has been suspended. Contact support.'); return }
    // Migrate: sign up (or in) with the same password under the auth email
    let mig = await SB.auth.signUp({ email: authEmail(u), password: p, options: { data: { username: u } } })
    if (mig.error) {
      mig = await SB.auth.signInWithPassword({ email: authEmail(u), password: p })
    }
    if (!mig.data?.session) { serr('Migration failed — please try again.'); return }
    const profile = await profileForAuthUser(mig.data.user)
    if (profile) {
      U = await claimGuestProgress(profile)
      U.isGuest = false
      closeAuth(); hideSplash()
      toast(`👋 Welcome back, ${U.username}!`, 'g')
      boot()
    } else serr('Account setup failed — try again.')
  } catch (e) {
    serr('Something went wrong — please try again.')
  } finally {
    btn.disabled = false; btn.textContent = '🎯 Login'
  }
}

// ── SIGNUP (Supabase Auth) ──
async function doSignup() {
  const u = g('suu').value.trim(), p = g('sup').value, c = g('suc').value
  if (!u || !p || !c) return serr('Fill in all fields.')
  if (u.length < 3) return serr('Username: 3+ characters.')
  if (u.length > 20) return serr('Username: max 20 characters.')
  if (!/^[a-zA-Z0-9_]+$/.test(u)) return serr('Username: only letters, numbers and underscore allowed.')
  if (p.length < 6) return serr('Password: 6+ characters.')
  if (p.length > 100) return serr('Password: max 100 characters.')
  if (p !== c) return serr('Passwords do not match.')
  const btn = g('sbtn'); btn.disabled = true; btn.textContent = '…'
  try {
    const { data: ex } = await SB.from('profiles').select('id').eq('username', u).maybeSingle()
    if (ex) { serr('Username taken.'); return }
    const { data, error } = await SB.auth.signUp({
      email: authEmail(u), password: p,
      options: { data: { username: u } }
    })
    if (error) { serr(error.message.includes('already') ? 'Account already exists — try logging in.' : 'Signup failed: ' + error.message); return }
    // Email confirmation may be required — try to get a session either way
    let session = data.session
    if (!session) {
      const { data: si } = await SB.auth.signInWithPassword({ email: authEmail(u), password: p })
      session = si?.session
    }
    if (!session) { serr('Check your email to confirm your account, then log in.'); return }
    const profile = await profileForAuthUser(data.user || session.user)
    if (!profile) { serr('Account setup failed — try again.'); return }
    const hadGuest = !!loadGuest()
    U = await claimGuestProgress(profile)
    U.isGuest = false
    closeAuth(); hideSplash()
    toast(hadGuest ? '🎉 Account created — guest progress merged!' : '🎉 Welcome! 500 free tokens!', 'g')
    boot()
  } catch (e) {
    serr('Something went wrong.')
  } finally {
    btn.disabled = false; btn.textContent = '🎁 Create Account'
  }
}

// ── LOGOUT ──
async function doLogout() {
  stopTimers()
  try { await SB.auth.signOut() } catch (e) { }
  U = null
  // Return to guest session if one exists, else splash
  const guest = loadGuest()
  if (guest) {
    U = guest
    hideSplash(); boot()
    toast('👋 Back to guest mode', 'g')
  } else {
    g('app').style.display = 'none'
    showSplash()
  }
}

// ── AUTO-LOGIN / RESTORE ──
;(async () => {
  // 1) Existing Supabase Auth session → registered user
  try {
    const { data: { session } } = await SB.auth.getSession()
    if (session?.user) {
      const profile = await profileForAuthUser(session.user)
      if (profile && !profile.is_banned) {
        U = await claimGuestProgress(profile)
        U.isGuest = false
        hideSplash(); boot(); return
      }
      await SB.auth.signOut()
    }
  } catch (e) { }
  // 2) Existing guest → straight into the game
  const guest = loadGuest()
  if (guest) {
    U = guest
    hideSplash(); boot(); return
  }
  // 3) Nobody → name splash
  showSplash()
})()
