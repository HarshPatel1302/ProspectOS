import {
  getAppMode,
  getGeminiApiKey,
  isAdvancedProvidersEnabled,
  isClaudeConfigured,
  isDemoMode,
  isGeminiConfigured,
  isGmailSendingEnabled,
  isManualLeadMode,
  isTallyEnabled,
  getGmailClientId,
} from "@/lib/config/app-mode";
import { getProviderStatus } from "@/lib/providers/registry";
import { prisma } from "@/lib/db/prisma";

export type ProviderCatalogEntry = {
  id: string;
  name: string;
  description: string;
  pricing: "free" | "paid" | "freemium";
  pricingNote: string;
  envVars: string[];
  setupSteps: string[];
  configured: boolean;
  category: "ai" | "lead_source" | "enrichment" | "outbound" | "alerts" | "demo";
  advancedOnly?: boolean;
};

export function getProviderCatalog(): ProviderCatalogEntry[] {
  const status = getProviderStatus();
  return [
    {
      id: "gemini",
      name: "Google Gemini AI",
      description: "Lead scoring, course matching, outreach drafts, and call scripts.",
      pricing: "freemium",
      pricingNote: "Free tier available; pay-as-you-go after limits.",
      envVars: ["GEMINI_API_KEY or GOOGLE_GENERATIVE_AI_API_KEY"],
      setupSteps: [
        "Create API key at aistudio.google.com",
        "Add GEMINI_API_KEY to Vercel env",
        "Redeploy ProspectOS",
      ],
      configured: isGeminiConfigured(),
      category: "ai",
    },
    {
      id: "claude",
      name: "Claude AI (Advanced)",
      description: "Optional alternative AI for scoring and outreach.",
      pricing: "paid",
      pricingNote: "Anthropic API is paid per token.",
      envVars: ["ANTHROPIC_API_KEY"],
      setupSteps: ["Create key at console.anthropic.com", "Set ENABLE_ADVANCED_PROVIDERS=true"],
      configured: isClaudeConfigured(),
      category: "ai",
      advancedOnly: true,
    },
    {
      id: "tally",
      name: "Lead Form Webhook",
      description: "Auto-import leads when students submit your Tally/Google Form.",
      pricing: "free",
      pricingNote: "Tally free plan supports webhooks.",
      envVars: ["ENABLE_TALLY_WEBHOOK=true", "APP_URL"],
      setupSteps: [
        "Set ENABLE_TALLY_WEBHOOK=true",
        "Paste webhook URL in Tally → Integrations → Webhooks",
      ],
      configured: isTallyEnabled(),
      category: "lead_source",
    },
    {
      id: "gmail",
      name: "Gmail Sending",
      description: "Send approved emails only — never auto-send without your click.",
      pricing: "free",
      pricingNote: "Uses your Google account OAuth.",
      envVars: ["GMAIL_CLIENT_ID", "GMAIL_CLIENT_SECRET", "ENABLE_GMAIL_SENDING=true"],
      setupSteps: ["Create Google Cloud OAuth credentials", "Set ENABLE_GMAIL_SENDING=true"],
      configured: !!(getGmailClientId() && isGmailSendingEnabled()),
      category: "outbound",
      advancedOnly: true,
    },
    {
      id: "apify",
      name: "Apify LinkedIn",
      description: "Automated LinkedIn lead search (advanced outbound).",
      pricing: "paid",
      pricingNote: "Apify charges per actor run.",
      envVars: ["APIFY_TOKEN", "APIFY_ACTOR_ID"],
      setupSteps: ["Create Apify account", "Set ENABLE_ADVANCED_PROVIDERS=true"],
      configured: status.apify.configured,
      category: "lead_source",
      advancedOnly: true,
    },
    {
      id: "phantombuster",
      name: "PhantomBuster",
      description: "LinkedIn automation for outbound prospecting.",
      pricing: "paid",
      pricingNote: "Monthly subscription required.",
      envVars: ["PHANTOMBUSTER_API_KEY", "PHANTOMBUSTER_AGENT_ID"],
      setupSteps: ["Create PhantomBuster account"],
      configured: status.phantombuster.configured,
      category: "lead_source",
      advancedOnly: true,
    },
    {
      id: "apollo",
      name: "Apollo Enrichment",
      description: "Enrich leads with company and contact data.",
      pricing: "freemium",
      pricingNote: "Free credits, then paid.",
      envVars: ["APOLLO_API_KEY"],
      setupSteps: ["Create Apollo.io API key"],
      configured: status.apollo.configured,
      category: "enrichment",
      advancedOnly: true,
    },
    {
      id: "scrapegraph",
      name: "ScrapeGraphAI",
      description: "AI-powered web scraping for lead research.",
      pricing: "paid",
      pricingNote: "Paid API usage.",
      envVars: ["SCRAPEGRAPH_API_KEY"],
      setupSteps: ["Create ScrapeGraphAI account"],
      configured: status.scrapegraph.configured,
      category: "enrichment",
      advancedOnly: true,
    },
    {
      id: "telegram",
      name: "Telegram Alerts",
      description: "Hot lead alerts to your phone when forms are submitted.",
      pricing: "free",
      pricingNote: "Telegram Bot API is free.",
      envVars: ["TELEGRAM_BOT_TOKEN", "TELEGRAM_CHAT_ID"],
      setupSteps: ["Create bot via @BotFather", "Get your chat ID"],
      configured: !!(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID),
      category: "alerts",
    },
    {
      id: "demo",
      name: "Demo Data Mode",
      description: "Generate sample leads for testing (developer only).",
      pricing: "free",
      pricingNote: "Local/dev only.",
      envVars: ["ENABLE_DEMO_MODE=true"],
      setupSteps: ["Set ENABLE_DEMO_MODE=true in .env"],
      configured: isDemoMode(),
      category: "demo",
      advancedOnly: true,
    },
  ];
}

export async function getHiddenProviderIds(): Promise<string[]> {
  const settings = await prisma.appSetting.findMany({
    where: { key: { startsWith: "hidden_provider_" } },
  });
  return settings
    .filter((s) => s.value === "true")
    .map((s) => s.key.replace("hidden_provider_", ""));
}
