# ProspectOS

**Repository:** [github.com/HarshPatel1302/ProspectOS](https://github.com/HarshPatel1302/ProspectOS)  
**Production:** [prospectos-zeta.vercel.app](https://prospectos-zeta.vercel.app)

CRM for **NDM SK Technology Pvt. Ltd.** — job-oriented IT training lead management.

## 1. Manual Lead Mode (default)

No API keys required. ProspectOS works as your CRM:

- **Import** leads via CSV or paste from Google Sheets (`/import`)
- **Add** leads manually from WhatsApp/calls
- **Track** pipeline, follow-ups, and notes
- **Score** leads with rule-based fallback until Gemini is configured

When no AI keys are set, Settings shows:

> *Manual Lead Mode is active. Import leads using CSV or Google Sheets and use ProspectOS as your CRM.*

## 2. How to import leads

1. Open **Import** in the sidebar (or top bar → Import CSV)
2. **Upload CSV** or **paste rows** copied from Google Sheets
3. Review the validation preview (errors highlighted per row)
4. Click **Import valid rows**

**Required columns:** `name`, `location`, `currentStatus`, `whatTheyAreLookingFor`, `source`  
**Optional:** `phone`, `email`, `linkedinUrl` — blank stays blank (never invented)

Download sample: `/samples/prospectos-leads-sample.csv`

**Lead Form Webhook (optional):** Set `ENABLE_TALLY_WEBHOOK=true` and paste webhook URL in Tally form integrations.

## 3. How to set up Gemini API

1. Create a key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey)
2. Add to Vercel (or `.env`):
   ```
   GEMINI_API_KEY=your-key-here
   ```
3. Redeploy ProspectOS
4. Settings → AI Scoring should show **Connected**

Gemini powers: lead scoring, course matching, WhatsApp/email/LinkedIn drafts, call scripts.

## 4. How to export leads

- Top bar → **Export CSV**
- Or `GET /api/leads/export`
- Includes all CRM fields: score, pipeline, contact info, notes

## 5. How to manage follow-ups

Each new lead gets an automatic **Day 0 / 2 / 5 / 10 / 15** sequence:

| Day | Task |
|-----|------|
| 0 | First contact |
| 2 | Follow-up check-in |
| 5 | Benefits / projects / placement |
| 10 | Ask for call |
| 15 | Final follow-up |

- **Follow-ups** page — all due tasks
- **Lead detail panel** → Follow-ups tab — mark Done, Skip, reschedule, add call notes
- **Dashboard** — Today's Work queues (Call now, WhatsApp today, New, Overdue)

## Stack

- Next.js 15 + TypeScript + Prisma + PostgreSQL (Neon)
- Google Gemini AI (primary) · Claude AI (optional advanced)
- NextAuth login for production

## Quick Start

```bash
cp .env.example .env
npm install
npm run db:push
npm run db:seed
npm run dev
```

## Deploy env vars (Vercel)

| Variable | Required |
|---|---|
| `DATABASE_URL` | Neon connection string |
| `APP_URL` / `NEXTAUTH_URL` | Production URL |
| `NEXTAUTH_SECRET` | Random 32+ chars |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Login |
| `GEMINI_API_KEY` | Recommended |
| `ENABLE_TALLY_WEBHOOK` | `true` if using Tally form |
| `ENABLE_ADVANCED_PROVIDERS` | `false` unless using Apify/Claude |

## Contact

NDM SK Technology Pvt. Ltd. · WhatsApp: **9770122064**
