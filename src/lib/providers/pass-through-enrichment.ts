import { calculateDataConfidence } from "@/lib/pipeline/confidence";
import type { EnrichedLead, RawLead } from "@/types";
import type { EnrichmentProvider } from "./types";

export class PassThroughEnrichmentProvider implements EnrichmentProvider {
  name = "pass-through";

  async enrich(rawLead: RawLead): Promise<EnrichedLead> {
    return {
      ...rawLead,
      emailStatus: rawLead.email ? "Unverified" : "Missing",
      phoneStatus: rawLead.phone ? "Unverified" : "Missing",
      dataConfidence: calculateDataConfidence(rawLead),
    };
  }
}
