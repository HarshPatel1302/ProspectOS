import type { Lead } from "@prisma/client";

export function formatLeadForCsvExport(
  lead: Lead & { courseMatch?: { name: string } | null }
) {
  return {
    serialNo: lead.serialNo,
    name: lead.name,
    phone: lead.phone || "",
    email: lead.email || "",
    whatsappNumber: lead.whatsappNumber || "",
    linkedinUrl: lead.linkedinUrl || "",
    location: lead.location || "",
    city: lead.city || "",
    state: lead.state || "",
    currentStatus: lead.currentStatus || "",
    whatTheyAreLookingFor: lead.whatTheyAreLookingFor || "",
    courseInterest: lead.courseInterest || "",
    courseMatch: lead.courseMatch?.name || "",
    courseFee: lead.courseFee ?? "",
    duration: lead.duration || "",
    aiScore: lead.aiScore ?? "",
    scoreTier: lead.scoreTier || "",
    aiScoreReason: lead.aiScoreReason || "",
    pipelineStage: lead.pipelineStage,
    nextFollowUpAt: lead.nextFollowUpAt?.toISOString() || "",
    lastContactedAt: lead.lastContactedAt?.toISOString() || "",
    source: lead.source,
    sourceUrl: lead.sourceUrl || "",
    sourceEvidence: lead.sourceEvidenceText || "",
    doNotContact: lead.doNotContact ? "yes" : "",
    callNotes: lead.callNotes || "",
    remarks: lead.remarks || "",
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
  "location",
  "currentStatus",
  "whatTheyAreLookingFor",
  "linkedinUrl",
  "source",
  "notes",
] as const;
