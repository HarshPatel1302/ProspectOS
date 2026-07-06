import { ProviderNotConfiguredError } from "./types";
import type { SearchPlan } from "@/types";
import type { LeadSourceProvider } from "./types";

export class ApifyLinkedInProvider implements LeadSourceProvider {
  name = "apify";
  private actorId: string;

  constructor(actorId = process.env.APIFY_ACTOR_ID || "") {
    this.actorId = actorId;
  }

  isConfigured(): boolean {
    return !!process.env.APIFY_TOKEN;
  }

  async runSearch(_searchPlan: SearchPlan): Promise<import("@/types").RawLead[]> {
    if (!this.isConfigured()) {
      throw new ProviderNotConfiguredError("Apify LinkedIn", "APIFY_TOKEN");
    }
    throw new Error(
      "ApifyLinkedInProvider adapter stub — configure APIFY_ACTOR_ID and implement actor run in Phase 2"
    );
  }
}

export class PhantomBusterLinkedInProvider implements LeadSourceProvider {
  name = "phantombuster";
  private agentId: string;

  constructor(agentId = process.env.PHANTOMBUSTER_AGENT_ID || "") {
    this.agentId = agentId;
  }

  isConfigured(): boolean {
    return !!process.env.PHANTOMBUSTER_API_KEY;
  }

  async runSearch(_searchPlan: SearchPlan): Promise<import("@/types").RawLead[]> {
    if (!this.isConfigured()) {
      throw new ProviderNotConfiguredError("PhantomBuster", "PHANTOMBUSTER_API_KEY");
    }
    throw new Error(
      "PhantomBusterLinkedInProvider adapter stub — configure PHANTOMBUSTER_AGENT_ID in Phase 2"
    );
  }
}

export class ApolloEnrichmentProvider {
  name = "apollo";

  isConfigured(): boolean {
    return !!process.env.APOLLO_API_KEY;
  }

  async enrich() {
    if (!this.isConfigured()) {
      throw new ProviderNotConfiguredError("Apollo", "APOLLO_API_KEY");
    }
    throw new Error("ApolloEnrichmentProvider — implement in Phase 2");
  }
}

export class ScrapeGraphProvider {
  name = "scrapegraph";

  isConfigured(): boolean {
    return !!process.env.SCRAPEGRAPH_API_KEY;
  }

  async extract() {
    if (!this.isConfigured()) {
      throw new ProviderNotConfiguredError("ScrapeGraphAI", "SCRAPEGRAPH_API_KEY");
    }
    throw new Error("ScrapeGraphProvider — implement in Phase 2");
  }
}

export function getProviderStatus() {
  return {
    apify: {
      configured: !!process.env.APIFY_TOKEN,
      label: "Apify LinkedIn",
      actorId: process.env.APIFY_ACTOR_ID || null,
    },
    phantombuster: {
      configured: !!process.env.PHANTOMBUSTER_API_KEY,
      label: "PhantomBuster",
      agentId: process.env.PHANTOMBUSTER_AGENT_ID || null,
    },
    apollo: { configured: !!process.env.APOLLO_API_KEY, label: "Apollo Enrichment" },
    scrapegraph: {
      configured: !!process.env.SCRAPEGRAPH_API_KEY,
      label: "ScrapeGraphAI",
    },
    claude: { configured: !!process.env.ANTHROPIC_API_KEY, label: "Claude AI" },
    gmail: {
      configured: !!(
        (process.env.GMAIL_CLIENT_ID || process.env.GOOGLE_CLIENT_ID) &&
        (process.env.GMAIL_CLIENT_SECRET || process.env.GOOGLE_CLIENT_SECRET)
      ),
      enabled: process.env.ENABLE_GMAIL_SENDING === "true" || process.env.GMAIL_SENDING_ENABLED === "true",
      label: "Gmail",
    },
    gemini: {
      configured: !!(process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY),
      label: "Google Gemini AI",
    },
  };
}

export function getLeadSourceProvider(source?: string): LeadSourceProvider {
  if (source === "apify" && process.env.APIFY_TOKEN) {
    return new ApifyLinkedInProvider();
  }
  if (source === "phantombuster" && process.env.PHANTOMBUSTER_API_KEY) {
    return new PhantomBusterLinkedInProvider();
  }
  if (process.env.APIFY_TOKEN) {
    return new ApifyLinkedInProvider();
  }
  if (process.env.PHANTOMBUSTER_API_KEY) {
    return new PhantomBusterLinkedInProvider();
  }

  throw new ProviderNotConfiguredError(
    "Outbound lead search",
    "APIFY_TOKEN or PHANTOMBUSTER_API_KEY. Real leads come from your Tally form webhook or Add Lead."
  );
}
