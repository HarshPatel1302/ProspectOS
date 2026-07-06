import { NextResponse } from "next/server";

export async function GET() {
  const appUrl = process.env.APP_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";
  const webhookUrl = `${appUrl.replace(/\/$/, "")}/api/webhooks/tally`;

  return NextResponse.json({
    tally: {
      webhookUrl,
      setupSteps: [
        "Deploy ProspectOS to Vercel (or use ngrok for local testing)",
        "Open your Tally form → Integrations → Webhooks",
        `Paste webhook URL: ${webhookUrl}`,
        "Event: Form submission",
        "Submit a test form and check Leads in ProspectOS",
      ],
      localDevNote:
        "Tally cannot reach localhost. Use ngrok (ngrok http 3000) or deploy to Vercel first.",
    },
    deployment: {
      recommended: "Vercel + Neon PostgreSQL",
      requiredEnv: ["DATABASE_URL", "APP_URL", "ANTHROPIC_API_KEY (optional but recommended)"],
    },
  });
}
