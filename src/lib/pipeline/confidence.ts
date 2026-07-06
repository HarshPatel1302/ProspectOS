import type { RawLead } from "@/types";

export function calculateDataConfidence(lead: Partial<RawLead>): number {
  let score = 0;

  if (lead.email) score += 30;
  if (lead.phone) score += 20;
  if (lead.linkedinUrl) score += 15;
  if (lead.sourceUrl || lead.sourceEvidenceText) score += 15;
  if (lead.location) score += 10;
  if (lead.buyingIntentSignals && lead.buyingIntentSignals.length > 0) score += 10;

  return Math.min(100, score);
}

export function compareConfidence(a: number, b: number): number {
  return a - b;
}

export function pickBetterValue<T>(
  existing: T | null | undefined,
  incoming: T | null | undefined,
  existingConfidence: number,
  incomingConfidence: number
): T | null | undefined {
  if (incoming == null || incoming === "") return existing;
  if (existing == null || existing === "") return incoming;
  return incomingConfidence >= existingConfidence ? incoming : existing;
}
