/* ═══ CONFIG — Supabase client, constants ═══ */
const SB = supabase.createClient(
  'https://sbuhfvlunfnkddomrust.supabase.co',
  'sb_publishable_0Lp7JtdpijYVXdOmV3MHiw_AfnimJkJ'
)

const TIERS = [
  { id: 1, name: 'Starter Win 🌟', desc: '2,500 tokens + play 5 games', balReq: 2500, wagReq: 500, reward: '₹29', icon: '🌟' },
  { id: 2, name: 'Skilled Player ⭐', desc: '8,000 tokens + play 25 games', balReq: 8000, wagReq: 2500, reward: '₹99', icon: '⭐' },
  { id: 3, name: 'Elite Player 💎', desc: '20,000 tokens + play 80 games', balReq: 20000, wagReq: 8000, reward: '₹249', icon: '💎' },
]

// Username → auth email mapping (Supabase Auth requires an email)
const AUTH_DOMAIN = 'players.sattaex.app'
const authEmail = u => `${String(u).trim().toLowerCase().replace(/[^a-z0-9_]/g, '_')}@${AUTH_DOMAIN}`
