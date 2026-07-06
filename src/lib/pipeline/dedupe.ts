import {
  normalizeEmail,
  normalizeLinkedIn,
  normalizeNameLocation,
  normalizePhone,
} from "@/lib/utils";
import { compareConfidence, pickBetterValue } from "./confidence";
import type { EnrichedLead, RawLead } from "@/types";

export function getLeadDedupeKey(lead: Partial<RawLead>): string | null {
  const email = normalizeEmail(lead.email);
  if (email) return `email:${email}`;

  const phone = normalizePhone(lead.phone);
  if (phone) return `phone:${phone}`;

  const linkedin = normalizeLinkedIn(lead.linkedinUrl);
  if (linkedin) return `linkedin:${linkedin}`;

  if (lead.name) {
    return `name-location:${normalizeNameLocation(lead.name, lead.location)}`;
  }

  return null;
}

export function mergeLeads(existing: EnrichedLead, incoming: EnrichedLead): EnrichedLead {
  const existingConf = existing.dataConfidence;
  const incomingConf = incoming.dataConfidence;

  return {
    ...existing,
    name: pickBetterValue(existing.name, incoming.name, existingConf, incomingConf) || existing.name,
    title: pickBetterValue(existing.title, incoming.title, existingConf, incomingConf) ?? existing.title,
    company: pickBetterValue(existing.company, incoming.company, existingConf, incomingConf) ?? existing.company,
    college: pickBetterValue(existing.college, incoming.college, existingConf, incomingConf) ?? existing.college,
    email: pickBetterValue(existing.email, incoming.email, existingConf, incomingConf) ?? existing.email,
    phone: pickBetterValue(existing.phone, incoming.phone, existingConf, incomingConf) ?? existing.phone,
    linkedinUrl:
      pickBetterValue(existing.linkedinUrl, incoming.linkedinUrl, existingConf, incomingConf) ??
      existing.linkedinUrl,
    twitterUrl:
      pickBetterValue(existing.twitterUrl, incoming.twitterUrl, existingConf, incomingConf) ??
      existing.twitterUrl,
    website: pickBetterValue(existing.website, incoming.website, existingConf, incomingConf) ?? existing.website,
    location: pickBetterValue(existing.location, incoming.location, existingConf, incomingConf) ?? existing.location,
    whatTheyAreLookingFor:
      pickBetterValue(
        existing.whatTheyAreLookingFor,
        incoming.whatTheyAreLookingFor,
        existingConf,
        incomingConf
      ) ?? existing.whatTheyAreLookingFor,
    sourceUrl:
      pickBetterValue(existing.sourceUrl, incoming.sourceUrl, existingConf, incomingConf) ??
      existing.sourceUrl,
    sourceEvidenceText:
      incoming.sourceEvidenceText && incomingConf >= existingConf
        ? `${existing.sourceEvidenceText || ""}\n---\n${incoming.sourceEvidenceText}`.trim()
        : existing.sourceEvidenceText,
    dataConfidence: Math.max(existingConf, incomingConf),
    buyingIntentSignals: [
      ...(existing.buyingIntentSignals || []),
      ...(incoming.buyingIntentSignals || []),
    ],
    source: existing.source,
  };
}

export function dedupeLeads(leads: EnrichedLead[]): EnrichedLead[] {
  const map = new Map<string, EnrichedLead>();

  for (const lead of leads) {
    const key = getLeadDedupeKey(lead);
    if (!key) {
      map.set(`unique:${Math.random()}`, lead);
      continue;
    }

    const existing = map.get(key);
    if (!existing) {
      map.set(key, lead);
      continue;
    }

    const merged =
      compareConfidence(existing.dataConfidence, lead.dataConfidence) >= 0
        ? mergeLeads(existing, lead)
        : mergeLeads(lead, existing);
    map.set(key, merged);
  }

  return Array.from(map.values());
}

export function dedupeAgainstExisting(
  incoming: EnrichedLead[],
  existing: Array<{ email?: string | null; phone?: string | null; linkedinUrl?: string | null; name: string; location?: string | null }>
): EnrichedLead[] {
  const existingKeys = new Set(
    existing
      .map((lead) =>
        getLeadDedupeKey({
          email: lead.email,
          phone: lead.phone,
          linkedinUrl: lead.linkedinUrl,
          name: lead.name,
          location: lead.location,
        })
      )
      .filter(Boolean) as string[]
  );

  return incoming.filter((lead) => {
    const key = getLeadDedupeKey(lead);
    return !key || !existingKeys.has(key);
  });
}
