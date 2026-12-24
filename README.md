# Save or Doom It — The World's Only Digital Pet

A real-time, multiplayer web game where the entire planet shares **one adorable digital creature** on a single live countdown screen (`60:00` starting life, `120:00` max cap). Visitors can **Feed (+1 Min)** for free once per hour, or pay **$1 in low-fee crypto (TON / Solana / Polygon USDT)** to join the live war between **Team Good** and **Team Evil**. If the timer hits `00:00`, the site transforms into a dramatic **Memorial Cemetery** before launching **Season #2** with a brand-new creature.

---

## Folder Structure

```text
save-or-doom-it/
├── package.json                  # Root helper scripts
├── render.yaml                   # Render free-tier backend blueprint
├── .gitignore
├── server/                       # Node.js + Express + Socket.io backend
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── index.js              # Express, Socket.io, 1s authoritative clock
│       ├── config.js             # Constants, Season roster, hats, networks
│       ├── utils/
│       │   └── sanitize.js       # Nickname profanity & URL filter
│       ├── storage/
│       │   ├── models.js         # Optional Mongoose schemas
│       │   └── store.js          # In-memory fallback + MongoDB Atlas persistence
│       ├── game/
│       │   └── gameEngine.js     # Core state machine, shield DR, cemetery, seasons
│       ├── payments/
│       │   └── cryptoProviders.js# OxaPay / Cryptomus invoice & webhook verification
│       └── routes/
│           ├── api.js            # /api/health, /api/state, /api/feed, /api/payments/create
│           ├── webhooks.js       # /api/webhooks/crypto (HMAC/MD5 + idempotency)
│           └── dev.js            # /api/dev/* (disabled when ENABLE_DEV_MODE=false)
└── client/                       # React + Vite + Tailwind CSS frontend
    ├── package.json
    ├── .env.example
    ├── vercel.json               # SPA routing for Vercel
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css             # Keyframe animations & mood VFX
        ├── lib/
        │   ├── socket.js         # Socket.io singleton & clientId UUID
        │   ├── api.js            # Fetch wrapper
        │   ├── constants.js      # Action metadata, hats, formatters
        │   └── soundEngine.js    # Procedural Web Audio API synthesizer
        └── components/
            ├── TopHud.jsx        # Online count, Season #, Lifespan, Mute, Dev toggle
            ├── CountdownTimer.jsx# Massive MM:SS timer + floating deltas + status chips
            ├── CreatureStage.jsx # Expressive SVG pet + Hats + Shield + Particles
            ├── TugOfWarBar.jsx   # Live Good vs Evil $ progress bar
            ├── ActionDeck.jsx    # Free Feed + Team Good / Team Evil split war buttons
            ├── BattleFeed.jsx    # Real-time scrolling action log
            ├── PaymentModal.jsx  # $1 USDT modal (TON/Solana/Polygon) + Dev simulator
            ├── CemeteryView.jsx  # Gravestone, Final Blow Killer, Leaderboards, Season 2
            └── DevToolbar.jsx    # Instant timer presets, kill, reset feed, next season
```

---

## Local Setup & Run

### 1. Install Dependencies
```bash
# On macOS / Linux:
npm --prefix server install && npm --prefix client install

# On Windows PowerShell (if npm.ps1 execution policy is restricted):
npm.cmd --prefix server install; npm.cmd --prefix client install
```

### 2. Configure Environment Files (Optional for Local Dev)
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```
Out of the box, the server runs cleanly with **zero external setup**:
- **Storage**: Fast in-memory state (set `MONGODB_URI` to enable Atlas persistence).
- **Dev Test Mode**: Enabled automatically outside production (`ENABLE_DEV_MODE=true`).

### 3. Start Backend & Frontend
Open two terminals:

**Terminal 1 — Backend (`http://localhost:3001`):**
```bash
cd server && npm run dev
```
*(Use `npm.cmd run dev` on restricted Windows PowerShell.)*

**Terminal 2 — Frontend (`http://localhost:5173`):**
```bash
cd client && npm run dev
```

Visit `http://localhost:5173`. Open it in two browser tabs to see live Socket.io sync, screen shake, particle effects, and presence updates in real time!

---

## Testing Everything with Dev Test Mode

With Dev Test Mode enabled (amber toolbar under the header):
1. **Free Feed (+1 Min)**: Click **Feed (+1 Min)** — adds `+1:00` with floating apple/hearts. Clicking again shows the hourly cooldown timer (`59:59`). Click **Reset Feed** in the Dev Toolbar to test again.
2. **Mood States**: Click `45m` (Healthy bouncing), `15m` (Anxious sweating & looking around), or `2m` (Critical crying + pulsing red heartbeat vignette).
3. **Team Good ($1 actions)**: Click **Elixir of Life**, **Protective Shield**, or **Custom Hat / Crown**, enter a nickname, and click **Dev Test Mode: Simulate $1 Payment Instantly**.
4. **Shield Block + 50% DR**: Activate a Shield, then trigger **Volcano Strike** once (blocked for `0` damage with cyan ripple!), then strike again (reduced damage: `-5:00`!).
5. **Toxic Poison**: Trigger **Toxic Poison** to see the creature turn toxic green with bubbling particles for 15 seconds.
6. **Cemetery Mode & Season #2**: Click **Instant Kill** (or set timer to `10s` and watch it hit `00:00`) to trigger the ascending ghost animation and Cemetery Mode with **Final Blow Killer**, **Most Wanted Killers**, **Hall of Heroes**, and the **Season #2** hatch button.

---

## Crypto Micro-Payment Webhooks (`/api/webhooks/crypto`)

### OxaPay (Recommended — Low Fees, Easy USDT Setup)
1. Create a merchant account on [OxaPay](https://oxapay.com) and copy your Merchant API Key.
2. Set in `server/.env` (or Render Environment Variables):
   ```env
   CRYPTO_PROVIDER=oxapay
   OXAPAY_MERCHANT_API_KEY=your_key_here
   PUBLIC_BACKEND_URL=https://your-backend.onrender.com
   PUBLIC_FRONTEND_URL=https://your-app.vercel.app
   ```
3. Every invoice registers callback URL `https://your-backend.onrender.com/api/webhooks/crypto?provider=oxapay`.
4. Inbound webhooks are verified with **HMAC-SHA512** (`hmac` header) using `crypto.timingSafeEqual` and guarded for **idempotency** per `orderId`.

### Cryptomus
1. Set `CRYPTO_PROVIDER=cryptomus`, `CRYPTOMUS_MERCHANT_ID`, and `CRYPTOMUS_PAYMENT_KEY`.
2. Callbacks hit `https://your-backend.onrender.com/api/webhooks/crypto?provider=cryptomus` and are verified via MD5 payload signature.

---

## Free-Tier Deployment Guide

### Step 1: MongoDB Atlas (Free M0 — Optional Persistence)
1. Create a free **M0 Sandbox** cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Add a database user and allow Network Access from `0.0.0.0/0` (required for Render dynamic IPs).
3. Copy your connection string (`mongodb+srv://...`) for `MONGODB_URI`.

### Step 2: Deploy Backend on Render (Free Tier)
1. Push this repo to GitHub.
2. In [Render](https://render.com), click **New → Blueprint** and select this repo (it auto-detects `render.yaml`), OR create a **Web Service**:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
3. Set Environment Variables:
   - `NODE_ENV=production`
   - `ENABLE_DEV_MODE=false` *(set `true` temporarily only if you want to demo simulator mode publicly)*
   - `CORS_ORIGIN=https://your-app.vercel.app`
   - `PUBLIC_BACKEND_URL=https://your-backend.onrender.com`
   - `PUBLIC_FRONTEND_URL=https://your-app.vercel.app`
   - `MONGODB_URI=<your atlas uri>` *(optional)*
   - `OXAPAY_MERCHANT_API_KEY=<your key>` *(when going live)*

### Step 3: Deploy Frontend on Vercel (Free Tier)
1. In [Vercel](https://vercel.com), click **Add New → Project** and import your GitHub repo.
2. Configure:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Add Environment Variable:
   - `VITE_API_URL=https://your-backend.onrender.com`
4. Deploy! Then copy your final Vercel URL back into Render's `CORS_ORIGIN` and `PUBLIC_FRONTEND_URL`.
