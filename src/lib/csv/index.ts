import type { Lead } from "@prisma/client";

export function formatLeadForCsvExport(
  lead: Lead & { courseMatch?: { name: string } | null }
) {
  return {
    serialNo: lead.serialNo,
    name: lead.name,
    phone: lead.phone || "",
    email: lead.email || "",
    linkedinUrl: lead.linkedinUrl || "",
    twitterUrl: lead.twitterUrl || "",
    website: lead.website || "",
    location: lead.location || "",
    currentStatus: lead.currentStatus || "",
    whatTheyAreLookingFor: lead.whatTheyAreLookingFor || "",
    courseMatch: lead.courseMatch?.name || "",
    aiScore: lead.aiScore ?? "",
    aiScoreReason: lead.aiScoreReason || "",
    buyingIntentSignals: JSON.stringify(lead.buyingIntentSignalsJson || []),
    pipelineStage: lead.pipelineStage,
    nextFollowUpAt: lead.nextFollowUpAt?.toISOString() || "",
    source: lead.source,
    sourceUrl: lead.sourceUrl || "",
    notes: lead.notes || "",
  };
}

export function leadsToCsv(
  leads: Array<Lead & { courseMatch?: { name: string } | null }>
): string {
  if (leads.length === 0) return "";

  const rows = leads.map(formatLeadForCsvExport);
  const headers = Object.keys(rows[0]);
  const escape = (value: unknown) => {
    const str = String(value ?? "");
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  return [
    headers.join(","),
    ...rows.map((row) => headers.map((h) => escape(row[h as keyof typeof row])).join(",")),
  ].join("\n");
}

export const CSV_IMPORT_COLUMNS = [
  "name",
  "phone",
  "email",
  "linkedinUrl",
  "location",
  "currentStatus",
  "whatTheyAreLookingFor",
  "source",
  "notes",
] as const;
