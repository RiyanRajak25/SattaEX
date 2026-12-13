<p align="center">
  <img src="./assets/readme/hero.png" width="100%" alt="SattaEX — Zero-build 11-game web arcade platform banner with Rocket Crash and 54-segment Spin Wheel live captures">
</p>

<p align="center">
  <img src="./assets/readme/typing-tagline.gif" width="840" alt="11 Arcade Engines · Guest Instant Play · Atomic Supabase RPC · 15 Achievements">
</p>

<p align="center">
  <img src="./assets/readme/wave-header.gif" width="100%" alt="SattaEX indigo and cyan animated pulse wave divider">
</p>

<p align="center">
  <a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript"><img src="https://img.shields.io/badge/JavaScript-ES6%2B_Zero_Build-F7DF1E?style=for-the-badge&logo=javascript&logoColor=000000" alt="JavaScript ES6+ Zero-Build badge"></a>
  <a href="https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API"><img src="https://img.shields.io/badge/HTML5_Canvas-11_Games-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5 Canvas 11 Games badge"></a>
  <a href="https://supabase.com/"><img src="https://img.shields.io/badge/Supabase-Auth_%2B_RLS-3ECF8E?style=for-the-badge&logo=supabase&logoColor=000000" alt="Supabase Auth and RLS badge"></a>
  <a href="https://www.postgresql.org/"><img src="https://img.shields.io/badge/PostgreSQL-4_Migrations-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL 4 Migrations badge"></a>
  <a href="https://vercel.com/"><img src="https://img.shields.io/badge/Vercel_%2B_Cloudflare-CSP_Edge-070A14?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel and Cloudflare CSP Edge badge"></a>
</p>

<p align="center">
  <a href="#01--arcade-catalog--live-game-surfaces"><b>Arcade Catalog</b></a> ·
  <a href="#02--architecture--player-economy-flow"><b>Architecture</b></a> ·
  <a href="#03--atomic-sql-rpc--verification"><b>SQL RPC &amp; Checks</b></a> ·
  <a href="#04--quickstart-migrations--security-audit"><b>Quickstart &amp; Security</b></a>
</p>

---

**SattaEX** is a zero-build modular web arcade and virtual-token platform (`Play Smart. Win Real.`) pairing **11 interactive HTML5 Canvas and physics games** with **Guest-First Instant Play**, a full retention engine (XP levels, seeded daily quests, 15 achievement badges, streak rewards, confetti overlays), and a **Supabase PostgreSQL + RLS** backend.

Visitors enter with a display name alone and start playing immediately with `500` free tokens persisted to `localStorage`. Registered accounts (`Supabase Auth` via `@players.sattaex.app`) automatically merge prior guest balances, stats, sessions, XP, and quests on first sign-in or signup.

---

<a id="01--arcade-catalog--live-game-surfaces"></a>
<p align="center">
  <img src="./assets/readme/section-01.svg" width="100%" alt="01 · Arcade and Screens — Guest Onboarding, Game Catalog and Canvas Modals">
</p>

<p align="center">
  <img src="./assets/readme/showcase-wall.png" width="100%" alt="Live SattaEX captures showing mobile guest view, all 11 games grid, XP achievements profile, Plinko pegboard, Minesweeper, and instant guest splash">
</p>

<p align="center">
  <img src="./assets/readme/bento-capabilities.svg" width="100%" alt="SattaEX four-pillar platform capabilities Bento grid">
</p>

### 11 Playable Mini-Games (`js/games/*.js`)

| # | Game | File | Mechanics &amp; Verified Multipliers |
| :-: | :--- | :--- | :--- |
| 1 | **Andar Bahar** | `js/games/andar.js` | Shuffled 52-card deck, joker rank match across Andar/Bahar piles (`1.92×` payout) |
| 2 | **Minesweeper** | `js/games/mines.js` | `5×5` grid (`3`, `5`, or `7` hidden mines) with compounding cash-out up to `60.00×` |
| 3 | **Rocket Crash** | `js/games/rocket.js` | Live `100ms` tick exponential climb (`×1.018`), manual or auto-eject triggers, crash history |
| 4 | **Bullseye Archery** | `js/games/bullseye.js` | `5`-arrow wind &amp; power timing challenge on concentric canvas rings (`1.1×` to `2.4×`) |
| 5 | **Plinko** | `js/games/plinko.js` | `8`-row pegboard ball drop across `low` (`0.5×–5.6×`), `mid` (`0.4×–13×`), and `high` (`0.2×–29×`) |
| 6 | **Crypto Trade** | `js/games/crypto.js` | `10`-second (`50 × 200ms`) simulated BTC tick trajectory (`UP` / `DOWN` prediction, `1.9×` payout) |
| 7 | **Penalty Kick** | `js/games/penalty.js` | `6`-zone goal corner shootout vs. diving goalkeeper (`1.9×` payout) |
| 8 | **Tower Climb** | `js/games/tower.js` | `8`-floor ascending `5`-column boulder ladder (`easy` up to `5.51×`, `med` `56.1×`, `hard` `1445.3×`) |
| 9 | **Advanced Dice** | `js/games/dice.js` | Interactive `Roll Over` / `Roll Under` slider (`1–99`) with live `92 / chance` multiplier |
| 10 | **Spin Wheel** | `js/games/wheel.js` | Canvas-drawn `54`-segment wheel (`4.5s` `easeOutCubic` physics spin, slots from `0×` up to `50×`) |
| 11 | **Standard Events** | `js/games/standard.js` | Admin-managed dynamic multiplier events streamed from Supabase `bet_events` |

---

<a id="02--architecture--player-economy-flow"></a>
<p align="center">
  <img src="./assets/readme/section-02.svg" width="100%" alt="02 · Architecture — Modular ES6+ Frontend and Supabase Schema">
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/readme/arch-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="./assets/readme/arch-light.svg">
    <img src="./assets/readme/arch-light.svg" width="100%" alt="SattaEX architecture diagram connecting hosting CSP edge, browser ES6+ client modules, economy/engagement layer, and Supabase PostgreSQL">
  </picture>
</p>

### Player Loop, XP Progression &amp; Tiered Redemptions

Every game round flows through `finishGame()` or `deductStake()` + `settleStakeRound()` in `js/economy.js`, triggering XP calculation, deterministic daily quests, achievement checks, and celebration overlays inside `js/engagement.js`:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/readme/player-flow-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="./assets/readme/player-flow-light.svg">
    <img src="./assets/readme/player-flow-light.svg" width="100%" alt="SattaEX player gameplay, XP quest progression, and redemption settlement flowchart">
  </picture>
</p>

<p align="center">
  <img src="./assets/readme/tech-stack.svg" width="100%" alt="SattaEX 8-module technology stack cards">
</p>

<details>
<summary><b>Retention Mechanics &amp; Reward Redemption Tiers (<code>js/engagement.js</code> &amp; <code>js/config.js</code>)</b></summary>

- **XP &amp; Levels (`levelFromXp`):** Earns `max(1, floor(fee * 0.5))` XP per round plus a `15%` profit bonus on wins (`Levels 1–99`), awarding `level * 25` bonus tokens and canvas confetti bursts (`burstConfetti`) on each level-up.
- **Daily Quests (`QUEST_POOL`):** Deterministic date-seeded rotation selects `3` daily objectives out of `9` (`Marathon`, `Grinder`, `On Fire`, `High Roller`, `Whale Watch`, `Demolitionist`, `Escape Artist`, `Card Shark`, `Sharpshooter`).
- **Achievements (`15` badges):** Tracks milestones from `First Blood` (`+50` tokens) through `Mega Winner` (`+1,000`) and `Tycoon Elite` (`+500`).
- **Streaks &amp; Weekly Claim:** Consecutive daily check-ins grant `50` / `100` (`Day 3+`) / `200` (`Day 7+`) tokens; tapping the profile avatar `5×` unlocks the weekly free-token drawer (`1,000` token/week cap in `250` increments).
- **Redemption Tiers (`TIERS`):**
  - **Tier 1 — Starter Win:** `2,500` tokens + `500` wagered -> `₹29` reward request
  - **Tier 2 — Skilled Player:** `8,000` tokens + `2,500` wagered -> `₹99` reward request
  - **Tier 3 — Elite Player:** `20,000` tokens + `8,000` wagered -> `₹249` reward request

</details>

---

<a id="03--atomic-sql-rpc--verification"></a>
<p align="center">
  <img src="./assets/readme/section-03.svg" width="100%" alt="03 · SQL RPC and Checks — Atomic Settlement, Platform Counts and Verification">
</p>

### Verified Platform Inventory &amp; Atomic SQL Settlement

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/readme/footprint-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="./assets/readme/footprint-light.svg">
    <img src="./assets/readme/footprint-light.svg" width="100%" alt="SattaEX verified source component counts chart across games, scripts, achievements, tables, CSS, and migrations">
  </picture>
</p>

`supabase/migrations/003_settle_round.sql` introduces a server-side atomic PL/pgSQL RPC (`public.settle_round`) using `SELECT ... FOR UPDATE` row locking to validate balance, deduct fees, credit payouts, update player counters, and log the `game_sessions` record in a single transaction:

<p align="center">
  <img src="./assets/readme/settle-round.png" width="100%" alt="Syntax-highlighted PostgreSQL PL/pgSQL settle_round atomic transaction function from supabase/migrations/003_settle_round.sql lines 8 to 41">
</p>

### Live Module Syntax &amp; Migration Verification (`node --check`)

Recorded live in PowerShell validating all `18` modular JavaScript files (`js/*.js` + `js/games/*.js`) cleanly with `0` syntax errors alongside the ordered `supabase/migrations/*.sql` sequence:

<p align="center">
  <img src="./assets/readme/smoke-demo.gif" width="100%" alt="Live VHS terminal verification running node --check across 18 JavaScript files and listing ordered Supabase SQL migrations">
</p>

---

<a id="04--quickstart-migrations--security-audit"></a>
<p align="center">
  <img src="./assets/readme/section-04.svg" width="100%" alt="04 · Deploy and Audit — Quickstart, Migrations and Security Review">
</p>

### 1. Run Locally (Zero Build Step)

Because **SattaEX** loads standard browser `<script>` modules and layered CSS tokens directly from `index.html`, no bundler or `npm install` step is required:

```bash
git clone https://github.com/RiyanRajak25/SattaEX.git
cd SattaEX

# Serve via any static file server (recommended over file:// for clean URLs & storage)
npx serve . -l 3000
# or: python -m http.server 3000
```

Open `http://localhost:3000/` for the player arcade (`index.html`), or `http://localhost:3000/admin1.html` for the operations console.

### 2. Apply Ordered Supabase Migrations (`supabase/migrations/`)

Execute all **4 SQL migrations strictly in numeric order** inside your **Supabase Dashboard -> SQL Editor**:

1. `000_schema.sql` — Creates `6` core tables (`profiles`, `game_sessions`, `bets`, `bet_events`, `redeem_requests`, `payments`) and indexes (`pgcrypto`).
2. `001_profiles_auth.sql` — Adds `auth_id`, `xp`, `level`, `achievements`, `quests`, `is_guest` and enables Row Level Security (RLS) policies across profiles, sessions, redeems, and active events.
3. `002_on_auth_user_created.sql` — Installs the `handle_new_user()` trigger on `auth.users` to initialize `500`-token profiles automatically.
4. `003_settle_round.sql` — Deploys the atomic `public.settle_round(...)` PL/pgSQL RPC function (`FOR UPDATE` row lock) for hardened server-side round settlement.

> **Hosting Configuration:** Deploy directly to **Vercel** (`vercel.json` configures `X-Frame-Options: DENY`, HSTS, strict CSP, and `cleanUrls: true`) or **Cloudflare Pages** (`_headers`).

### 3. Security Notes Before Production Real-Money Launch

> [!WARNING]
> Review these architectural boundaries carefully before enabling real-value payouts:
> 1. **Move RNG &amp; Balance Mutations Server-Side:** `js/games/*.js` currently evaluates round outcomes in the browser (`Math.random()`) before updating Supabase (`finishGame()`). Route stakes and outcomes through Edge Functions or `public.settle_round()` (`003_settle_round.sql`).
> 2. **Harden Admin Authentication:** `admin1.html` uses client-side credential verification — replace it with Supabase Auth + role-based RLS policies (`admin` claim).
> 3. **Synthetic Auth Emails:** `js/config.js` maps usernames to `<user>@players.sattaex.app`; disable *"Confirm email"* in Supabase Auth or collect real email addresses.
> 4. **Guest Trust Boundary:** Guest balances live strictly in `localStorage` (`sattex_guest`) and merge once into a registered profile via `claimGuestProgress()` — ensure redemption flows require authenticated server checks.

### 4. Repository Structure

```text
SattaEX/
├── index.html                  # Player arcade SPA shell, splash modal, 11 game modals & loader
├── admin1.html                 # Operations dashboard (metrics, redeems, users, sessions, events)
├── vercel.json                 # Vercel security headers (CSP, HSTS, X-Frame-Options) + cleanUrls
├── _headers                    # Cloudflare Pages security headers
├── css/
│   ├── tokens.css              # Design system variables (Indigo #5E8DFF, Cyan #22D3EE, Obsidian)
│   ├── base.css                # Reset, aurora backdrop animations, splash & toast styles
│   ├── components.css          # Modals, glass buttons, forms, achievement & result cards
│   ├── pages.css               # Topbar, nav tabs, profile, quests, leaderboard & tiers
│   └── games.css               # Canvas, grid, ladder, wheel, and bet-panel styles
├── js/
│   ├── config.js               # Supabase browser client, reward tiers, username-email mapper
│   ├── core.js                 # Shared state, guest persistence, utilities, SHA-256 helper
│   ├── economy.js              # Stakes, finishGame/settleStakeRound, streaks, weekly claim, tiers
│   ├── engagement.js           # Levels, XP formula, 9 daily quests, 15 badges, confetti canvas
│   ├── ui.js                   # Tab router, modal lifecycle, tier & profile DOM updaters
│   ├── feed.js                 # Live ticker, game history & leaderboard views
│   ├── auth.js                 # Guest entry, Supabase Auth, automatic guest->profile merge
│   └── games/                  # 11 standalone game modules (andar, bullseye, crypto, dice,
│                               #   mines, penalty, plinko, rocket, standard, tower, wheel)
└── supabase/
    └── migrations/             # 000_schema.sql -> 001_profiles_auth -> 002_trigger -> 003_rpc
```

---

<p align="center">
  <sub><b>SattaEX</b> — Modular HTML5 Canvas Arcade · Vanilla ES6+ · Supabase PostgreSQL &amp; RLS.</sub>
</p>
