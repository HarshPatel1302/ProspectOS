import { getProviderStatus } from "@/lib/providers/registry";
import { NextResponse } from "next/server";
import { COMPANY_INFO } from "@/lib/constants";
import { QUICK_REPLY_TEMPLATES, INSTAGRAM_BIO_CTA, TALLY_FORM_URL } from "@/lib/constants/quick-replies";

export async function GET() {
  const all = getProviderStatus();
  const connected = {
    tally: { configured: true, label: "Tally Form Webhook" },
    database: {
      configured: !!process.env.DATABASE_URL,
      label: "PostgreSQL (Neon)",
    },
  };
  const recommended = {
    claude: all.claude,
  };
  const comingLater = {
    apify: all.apify,
    phantombuster: all.phantombuster,
    apollo: all.apollo,
    scrapegraph: all.scrapegraph,
    gmail: all.gmail,
    telegram: {
      configured: !!(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID),
      label: "Telegram hot-lead alerts (optional)",
    },
  };

  const appUrl = process.env.APP_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";
  const webhookUrl = `${appUrl.replace(/\/$/, "")}/api/webhooks/tally`;

  return NextResponse.json({
    connected,
    recommended,
    comingLater,
    company: COMPANY_INFO,
    tally: {
      webhookUrl,
      formUrl: TALLY_FORM_URL,
      setupSteps: [
        "Open your Tally form → Integrations → Webhooks",
        `Paste webhook URL: ${webhookUrl}`,
        "Event: Form submission",
        "Submit a test form and check Leads in ProspectOS",
      ],
      localDevNote:
        "Tally cannot reach localhost. Use your Vercel URL or ngrok for local testing.",
    },
    quickReplies: QUICK_REPLY_TEMPLATES,
    instagramBioCta: INSTAGRAM_BIO_CTA,
    leadSources: ["Tally form (auto)", "Import CSV (top bar)", "Add Lead (Leads page)"],
  });
}
