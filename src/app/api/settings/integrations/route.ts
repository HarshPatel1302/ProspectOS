import { getAppMode, isGeminiConfigured, isManualLeadMode, isTallyEnabled } from "@/lib/config/app-mode";
import { COMPANY_INFO, PIPELINE_STAGES, TARGET_LOCATIONS } from "@/lib/constants";
import { QUICK_REPLY_TEMPLATES, TALLY_FORM_URL } from "@/lib/constants/quick-replies";
import { FOLLOW_UP_SEQUENCE } from "@/lib/followups/sequence";
import { getHiddenProviderIds, getProviderCatalog } from "@/lib/providers/catalog";
import { COMPLIANCE_RULES } from "@/lib/compliance/rules";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const appUrl = process.env.APP_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";
  const webhookUrl = `${appUrl.replace(/\/$/, "")}/api/webhooks/tally`;
  const hiddenIds = await getHiddenProviderIds();
  const catalog = getProviderCatalog().filter((p) => !hiddenIds.includes(p.id));

  return NextResponse.json({
    appMode: getAppMode(),
    manualLeadMode: isManualLeadMode(),
    company: COMPANY_INFO,
    sections: {
      general: {
        workspaceName: "ProspectOS — NDM SK Technology",
        manualLeadModeActive: isManualLeadMode(),
        manualLeadModeMessage:
          "Manual Lead Mode is active. Import leads using CSV or Google Sheets and use ProspectOS as your CRM.",
        contactWhatsApp: COMPANY_INFO.contactWhatsApp,
      },
      crm: {
        pipelineStages: PIPELINE_STAGES,
        defaultAssignee: "Harsh",
        targetCities: TARGET_LOCATIONS,
      },
      leadImport: {
        importUrl: "/import",
        sampleCsvUrl: "/samples/prospectos-leads-sample.csv",
        sources: ["CSV upload", "Paste rows", "Add Lead manually"],
        tally: isTallyEnabled()
          ? {
              label: "Lead Form Webhook",
              webhookUrl,
              formUrl: TALLY_FORM_URL,
              configured: true,
            }
          : null,
      },
      aiScoring: {
        gemini: {
          configured: isGeminiConfigured(),
          label: "Google Gemini AI",
          setupSteps: [
            "Create API key at aistudio.google.com",
            "Add GEMINI_API_KEY to Vercel env",
            "Redeploy ProspectOS",
          ],
        },
        claude: catalog.find((p) => p.id === "claude"),
      },
      followUpAutomation: {
        enabled: true,
        sequence: FOLLOW_UP_SEQUENCE,
      },
      advancedIntegrations: catalog.filter((p) => p.advancedOnly || p.category === "alerts"),
      compliance: {
        rules: COMPLIANCE_RULES,
      },
    },
    quickReplies: QUICK_REPLY_TEMPLATES,
    database: { configured: !!process.env.DATABASE_URL },
  });
}

export async function PATCH(request: Request) {
  const body = await request.json();
  if (body.hiddenProvider && typeof body.hidden === "boolean") {
    const key = `hidden_provider_${body.hiddenProvider}`;
    await prisma.appSetting.upsert({
      where: { key },
      create: { key, value: String(body.hidden) },
      update: { value: String(body.hidden) },
    });
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Invalid request" }, { status: 400 });
}
