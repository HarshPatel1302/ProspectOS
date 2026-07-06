# ProspectOS

**Repository:** [github.com/HarshPatel1302/ProspectOS](https://github.com/HarshPatel1302/ProspectOS)  
**Production:** [prospectos-zeta.vercel.app](https://prospectos-zeta.vercel.app)

CRM and outreach platform for **NDM SK Technology Pvt. Ltd.**

ProspectOS captures real student leads (Tally form, CSV import, manual entry), scores them with Claude AI, and helps counsellors follow up with copy-ready WhatsApp, email, and call scripts.

## Stack

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS + shadcn-style components
- Prisma ORM + PostgreSQL (Neon on Vercel)
- Claude AI (Anthropic) for scoring and outreach
- Tally webhook for automatic lead intake

## Lead sources (real only)

| Source | How |
|---|---|
| **Tally form** | Webhook auto-import |
| **CSV import** | Top bar → Import CSV |
| **Add Lead** | Leads page → manual entry (WhatsApp, calls, etc.) |

## Quick Start

```bash
cp .env.example .env
npm install
docker compose up -d   # or use Neon DATABASE_URL
npm run db:push
npm run db:seed          # seeds 7 courses only
npm run dev
```

Open [http://localhost:3000/dashboard](http://localhost:3000/dashboard)

## Deploy (Vercel + Neon)

| Variable | Required |
|---|---|
| `DATABASE_URL` | Neon connection string |
| `APP_URL` | `https://prospectos-zeta.vercel.app` |
| `NEXTAUTH_URL` | Same as APP_URL |
| `NEXTAUTH_SECRET` | Random 32+ char string |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Login credentials |
| `ANTHROPIC_API_KEY` | Recommended for AI scoring |
| `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` | Optional hot-lead phone alerts |

Tally webhook: `{APP_URL}/api/webhooks/tally`

## Pages

| Route | Description |
|---|---|
| `/dashboard` | Today's work, stats, hot leads |
| `/leads` | CRM table + detail panel |
| `/follow-ups` | Daily follow-up tasks |
| `/settings` | Tally, Claude, templates, DNC list |

## Tests

```bash
npm test
```

## Contact

NDM SK Technology Pvt. Ltd. · WhatsApp: **9770122064**
