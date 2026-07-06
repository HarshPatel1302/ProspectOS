import { getActiveAIProvider } from "@/lib/config/app-mode";
import {
  createFallbackScore,
} from "@/lib/providers/claude-ai-provider";
import type { EnrichedLead, LeadScoreResult } from "@/types";
import { ProviderName } from "@prisma/client";

export function getAIProviderName(): ProviderName {
  const active = getActiveAIProvider();
  if (active.name === "gemini") return ProviderName.gemini;
  if (active.name === "claude") return ProviderName.claude;
  return ProviderName.claude;
}

export async function scoreLeadWithAI(
  lead: EnrichedLead,
  courses: { name: string }[],
  skipScoring?: boolean
): Promise<LeadScoreResult> {
  if (skipScoring) return createFallbackScore(lead);

  const active = getActiveAIProvider();
  if (active.scoring) {
    try {
      return await active.scoring.score(lead, courses);
    } catch {
      return createFallbackScore(lead);
    }
  }
  return createFallbackScore(lead);
}
