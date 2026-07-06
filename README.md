# ProspectOS

**Repository:** [github.com/HarshPatel1302/ProspectOS](https://github.com/HarshPatel1302/ProspectOS)  
**Production:** [prospectos-zeta.vercel.app](https://prospectos-zeta.vercel.app)

Lead generation, research, CRM, and outreach automation platform for **NDM SK Technology Pvt. Ltd.**

ProspectOS helps you find students, freshers, and job seekers in Mumbai/Navi Mumbai/Kharghar/Panvel/Thane/Pune, score them with Claude AI, store them in a CRM, and generate copy-ready outreach (email, WhatsApp, LinkedIn, call scripts).

## Stack

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS + shadcn-style components
- Prisma ORM + PostgreSQL
- Claude AI (Anthropic) for search plans, scoring, outreach
- Mock lead provider for local demo (no API keys required for basic flow)
- Queue-ready job runner (sync in Phase 1, BullMQ + Redis in Phase 2)

## Prerequisites

- Node.js 20+
- Docker Desktop (recommended) **or** a hosted PostgreSQL database

## Quick Start

### 1. Clone and install

```bash
cd "/path/to/untitled folder"
cp .env.example .env
npm install
```

### 2. Start database

**Option A — Docker (recommended)**

```bash
brew services stop postgresql@16   # avoid port 5432 conflict if Homebrew Postgres is installed
docker compose up -d
npm run db:push
npm run db:seed
```

**Option B — Homebrew PostgreSQL**

```bash
brew services start postgresql@16
# create user/db once — see setup notes in repo history
npm run db:push
npm run db:seed
```

**Option C — Hosted DB**

Set `DATABASE_URL` in `.env` to your Neon/Supabase connection string, then `npm run db:push && npm run db:seed`.

### 3. Migrate and seed

Only needed on first setup or after switching database backends (Docker ↔ Homebrew):

```bash
npm run db:push
npm run db:seed
```

This creates:
- 7 NDM SK courses with fees/durations
- 20 demo leads across Mumbai/Navi Mumbai/Kharghar/Panvel/Thane
- Follow-up tasks, signals, and sample outreach drafts

### 4. Run the app

```bash
npm run dev
```

Open [http://localhost:3000/dashboard](http://localhost:3000/dashboard)

## Real leads (Tally form auto-import)

**Mock Search leads are fake.** For real students, use Tally form auto-import:

### How it works

```
Student fills Tally form → Tally sends webhook → ProspectOS saves lead → AI scores → shows in Dashboard/Leads
```

### Setup steps

1. **Deploy ProspectOS** to Vercel (see below) — Tally cannot reach `localhost`
2. Open **Settings** in ProspectOS → copy **Tally Webhook URL**
3. In **Tally** → your form → **Integrations** → **Webhooks** → paste URL → event: **Form submission**
4. Submit a test form → lead appears in **Leads** with `source = tally_form`

### Manual real leads (no deploy needed locally)

- **Leads** page → **Add Lead** button (WhatsApp / Instagram / call leads)
- **Import CSV** from Tally export (top bar)

---

## Deploy to Vercel (required for Tally auto-import)

Tally needs a **public HTTPS URL**. Local `npm run dev` only works with ngrok.

### Step 1 — Create Neon database (free)

1. Go to [neon.tech](https://neon.tech) → create project
2. Copy connection string → `DATABASE_URL` in Vercel env vars

### Step 2 — Deploy app

```bash
npm i -g vercel
cd "/path/to/untitled folder"
vercel
```

Or connect GitHub repo in [vercel.com](https://vercel.com) → Import project.

### Step 3 — Vercel environment variables

| Variable | Value |
|---|---|
| `DATABASE_URL` | Neon connection string |
| `APP_URL` | `https://your-app.vercel.app` |
| `NEXTAUTH_URL` | same as APP_URL |
| `NEXTAUTH_SECRET` | random 32+ char string |
| `ANTHROPIC_API_KEY` | your Claude key (recommended) |

### Step 4 — Initialize production database

```bash
DATABASE_URL="your-neon-url" npx prisma db push
DATABASE_URL="your-neon-url" npx prisma db seed
```

### Step 5 — Connect Tally

Webhook URL:

```
https://your-app.vercel.app/api/webhooks/tally
```

Paste in Tally → Integrations → Webhooks.

### Local testing alternative (before Vercel)

```bash
ngrok http 3000
# Use https://xxxx.ngrok.io/api/webhooks/tally in Tally
```

---

## Environment Variables

Copy `.env.example` to `.env`:

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection |
| `ANTHROPIC_API_KEY` | For AI features | Claude search/scoring/outreach |
| `APIFY_TOKEN` | Phase 2 | LinkedIn search via Apify |
| `PHANTOMBUSTER_API_KEY` | Phase 2 | LinkedIn automation |
| `APOLLO_API_KEY` | Phase 2 | Contact enrichment |
| `SCRAPEGRAPH_API_KEY` | Phase 2 | Web extraction |
| `GOOGLE_CLIENT_ID/SECRET` | Phase 3 | Gmail OAuth |
| `GMAIL_SENDING_ENABLED` | Phase 3 | Must be `true` to send email |
| `DEFAULT_DAILY_EMAIL_LIMIT` | No | Default 50/day |

## First Demo Search (no external APIs)

1. Go to **Search**
2. Enter: `Find 20 freshers in Kharghar looking for web developer internships`
3. Click **Generate Search Plan** (uses Claude if key set, otherwise fallback plan)
4. Click **Approve Plan**
5. Click **Run Lead Search** (uses MockLeadProvider)
6. Go to **Leads** → click a row → **Generate Outreach** → **Copy** WhatsApp draft

## Pages

| Route | Description |
|---|---|
| `/dashboard` | Stats, charts, hot leads, follow-ups |
| `/search` | Natural language lead search with plan approval |
| `/leads` | Dense CRM table + detail panel |
| `/lists` | Saved lead lists |
| `/campaigns` | Campaign builder (Phase 2) |
| `/follow-ups` | Daily follow-up tasks |
| `/settings` | Provider status, suppression list |

## API Routes

- `POST /api/search/plan` — Generate AI search plan
- `POST /api/search/run` — Execute approved search
- `GET /api/leads` — List/filter leads
- `GET /api/leads/export` — CSV export
- `POST /api/leads/import-csv` — CSV import
- `POST /api/leads/[id]/score` — Re-score lead
- `POST /api/leads/[id]/outreach` — Generate outreach drafts
- `GET /api/dashboard/stats` — Dashboard aggregates

## Compliance

- No auto-send for WhatsApp or LinkedIn (copy-paste only)
- Gmail sending requires manual approval (Phase 3) + daily cap
- Never invents email/phone — null if unknown
- Suppression list blocks DNC/opt-out leads
- Email templates include opt-out line
- Every lead stores `sourceUrl` + evidence text

## Tests

```bash
npm test
```

## Scripts

```bash
npm run dev          # Start dev server
npm run build        # Production build
npm run db:push      # Push schema to DB
npm run db:seed      # Seed courses + demo leads
npm run db:studio    # Prisma Studio
```

## Phase Roadmap

- **Phase 1 (current):** Mock provider, CRM UI, Claude scoring/outreach, CSV import/export
- **Phase 2:** Apify/PhantomBuster/Apollo/ScrapeGraph adapters, BullMQ jobs, campaign builder
- **Phase 3:** Gmail OAuth, approved send queue, analytics

## Contact

NDM SK Technology Pvt. Ltd. · WhatsApp/Phone: **97701 22064**
