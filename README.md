# SattaEX — Real-Time Web Gaming & Token Platform 🎯

A high-performance, responsive single-page casino and mini-game platform featuring 11 interactive games, real-time token economics, Stripe payment integration, a full administrative back-office, and gift card redemption workflows.

---

## 🚀 Overview

**SattaEX** is built as a serverless static web application optimized for deployment on platforms like Cloudflare Pages, Netlify, or Vercel. It leverages **Supabase** for database persistence, real-time state, and edge function execution, alongside **Stripe** for token purchase checkout.

### Key Highlights
- **11 Interactive Mini-Games**: Built using vanilla HTML5 Canvas, SVG, dynamic physics, and CSS animations with zero heavy frontend dependencies.
- **Token Economy**: Virtual token system (🪙) with tiered cashout rewards and wagering requirements.
- **Stripe Integration**: Secure checkout sessions for purchasing token credits with instant automated balance crediting via Supabase Edge Functions.
- **Admin Management Panel (`admin1.html`)**: Complete back-office dashboard for monitoring metrics, reviewing cashout requests, adjusting balances, moderating users, and tracking Stripe payments.
- **Social Proof & Live Win Feed**: Live ticker displaying recent winning sessions across the platform.
- **Hardenable Security Headers**: Pre-configured `_headers` file with strict Content Security Policy (CSP), anti-clickjacking, and HSTS rules.

---

## 🎮 Game Catalog

| # | Game | Type | Features & Mechanics |
|---|------|------|-----------------------|
| 1 | **Andar Bahar** | Indian Card Classic | 52-card virtual deck, animated dealing, Andar/Bahar spot betting with 1.95× payout |
| 2 | **Minesweeper** | Grid Strategy | Customizable mine density (1–24 mines) on a 5×5 grid with compounding cash-out multipliers |
| 3 | **Rocket Crash** | Crash / Burst Curve | Real-time SVG multiplier curve, manual and automated cash-out triggers, crash probability engine |
| 4 | **Bullseye Archery** | Skill & Timing | Interactive canvas targeting with dynamic crosswind drift, power gauge, and bullseye bonus |
| 5 | **Plinko** | Physics Ball Drop | Pegboard peg deflection simulation with low, medium, and high risk payout distributions |
| 6 | **Crypto Trade** | Market Prediction | 10-second Bitcoin (BTC) price prediction (UP / DOWN) with live price polling and SVG graph |
| 7 | **Penalty Kick** | Sports Arcade | Shootout mini-game featuring animated goalkeeper deflection physics |
| 8 | **Tower Climb** | Hazard Ladder | Multi-floor ascending hazard climb with risk-versus-reward compounding multipliers |
| 9 | **Advanced Dice** | Probability Slider | Classic Roll Over / Roll Under slider (1–99) with real-time win probability and multiplier display |
| 10 | **Spin Wheel** | Luck of the Draw | 8-segment prize wheel with easing physics and multipliers up to 10× |
| 11 | **Standard Events** | DB-Driven Odds | Dynamic betting events driven by Supabase `bet_events` (cricket matches, coin flips, etc.) |

---

## 📂 Project Structure

```plaintext
SattaEX/
├── _headers        # Production security headers (CSP, HSTS, X-Frame-Options)
├── admin1.html     # Administration dashboard & moderation panel
├── index1.html     # Main client web app containing all 11 games & token store
├── .gitignore      # Git exclusion rules
└── README.md       # Project documentation & security audit
```

---

## 🛠️ Architecture & Tech Stack

- **Frontend**: Vanilla JavaScript (ES6+), HTML5 Canvas, SVG, CSS3 with responsive dark theme styling.
- **Database & Backend**: [Supabase](https://supabase.com)
  - Tables: `profiles`, `game_sessions`, `redeem_requests`, `payments`, `bet_events`.
  - Edge Functions: `/create-order`, `/verify-payment`.
- **Payment Processing**: [Stripe](https://stripe.com) Checkout for INR token packages.
- **Hosting**: Cloudflare Pages / Static Web Server (`_headers` file included).

---

## 💳 Token Packages & Cashout Tiers

### Token Packages
- **Starter Pack**: ₹49 → 400 Tokens
- **Popular Pack**: ₹99 → 1,200 Tokens
- **Value Pack**: ₹249 → 4,000 Tokens
- **Pro Pack**: ₹499 → 10,000 Tokens

### Redemption Tiers
- **Tier 1 (Starter Win 🌟)**: 2,500 Tokens + 500 Wagering Requirement → ₹29 Reward Code
- **Tier 2 (Skilled Player ⭐)**: 8,000 Tokens + 2,500 Wagering Requirement → ₹99 Reward Code
- **Tier 3 (Elite Player 💎)**: 20,000 Tokens + 8,000 Wagering Requirement → ₹249 Reward Code

---

## 🔐 Security Audit & Production Recommendations

> [!WARNING]
> Before deploying this project to a live production environment handling real money transactions, review and address the following critical architectural items:

1. **Server-Side Game Logic & Balance Mutations**:
   - Currently, game results and balance updates are evaluated in client-side JavaScript (`Math.random()`) and committed directly to Supabase via the client.
   - *Recommendation*: Move balance mutations and random outcome generation into Supabase Edge Functions or PostgreSQL stored procedures (`SECURITY DEFINER`) with strict Row Level Security (RLS) policies.
2. **Admin Authentication**:
   - `admin1.html` contains client-side password verification.
   - *Recommendation*: Authenticate administrators via Supabase Auth with custom user roles (RBAC) and protect admin routes using server-side session tokens.
3. **Password Security**:
   - Current user passwords use un-salted client-side SHA-256.
   - *Recommendation*: Migrate to Supabase native Auth (`supabase.auth.signUp()` / `signInWithPassword()`) which provides bcrypt/argon2 hashing, email/phone verification, and secure session management.
4. **Row Level Security (RLS)**:
   - Ensure tables (`profiles`, `game_sessions`, `payments`, `redeem_requests`) enforce strict RLS policies so players can only view and mutate authorized data.
5. **Entrypoint Aliases**:
   - Standard static hosts expect `index.html` at root. Consider aliasing or serving `index1.html` as `index.html` on your deployment platform.

---

## 📄 License

This repository is maintained for educational and demonstration purposes. All rights reserved.
