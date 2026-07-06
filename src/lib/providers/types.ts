import type {
  CallScript,
  EnrichedLead,
  LeadScoreResult,
  OutreachVariants,
  RawLead,
  SearchPlan,
} from "@/types";

export interface LeadSourceProvider {
  name: string;
  runSearch(searchPlan: SearchPlan): Promise<RawLead[]>;
}

export interface EnrichmentProvider {
  name: string;
  enrich(rawLead: RawLead): Promise<EnrichedLead>;
}

export interface ScoringProvider {
  name: string;
  score(lead: EnrichedLead, courseCatalog: { name: string }[]): Promise<LeadScoreResult>;
}

export interface OutreachProvider {
  name: string;
  generateMessages(
    lead: EnrichedLead,
    course: { name: string; fee: number; duration: string },
    context?: Record<string, unknown>
  ): Promise<OutreachVariants>;
  generateCallScript(
    lead: EnrichedLead,
    course: { name: string; fee: number; duration: string }
  ): Promise<CallScript>;
}

export class ProviderNotConfiguredError extends Error {
  constructor(provider: string, envKey: string) {
    super(`${provider} is not configured. Add ${envKey} to your .env file.`);
    this.name = "ProviderNotConfiguredError";
  }
}
