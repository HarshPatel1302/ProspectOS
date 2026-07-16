import { z } from "zod";
import { sanitizeContact, isPlaceholderContact } from "@/lib/compliance/rules";

export const IMPORT_ROW_SCHEMA = z.object({
  name: z.string().min(1, "Name is required"),
  location: z.string().min(1, "Location is required"),
  currentStatus: z.string().min(1, "Current status is required"),
  whatTheyAreLookingFor: z.string().min(1, "What they are looking for is required"),
  source: z.string().min(1, "Source is required"),
  phone: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  linkedinUrl: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  company: z.string().optional().nullable(),
  title: z.string().optional().nullable(),
  industry: z.string().optional().nullable(),
});

export type ImportRow = z.infer<typeof IMPORT_ROW_SCHEMA>;

export type ImportRowResult = {
  rowIndex: number;
  data: ImportRow;
  status: "valid" | "warning" | "error";
  errors: string[];
  warnings: string[];
};

export function validateImportRow(row: Record<string, string>, rowIndex: number): ImportRowResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const normalized = {
    name: row.name?.trim() || "",
    location: row.location?.trim() || "",
    currentStatus: row.currentStatus?.trim() || "",
    whatTheyAreLookingFor: row.whatTheyAreLookingFor?.trim() || "",
    source: row.source?.trim() || "csv_import",
    phone: sanitizeContact(row.phone),
    email: sanitizeContact(row.email),
    linkedinUrl: row.linkedinUrl?.trim() || null,
    notes: row.notes?.trim() || null,
    company: row.company?.trim() || null,
    title: row.title?.trim() || null,
    industry: row.industry?.trim() || null,
  };

  if (row.phone && isPlaceholderContact(row.phone)) {
    warnings.push("Phone looked like a placeholder — kept blank");
  }
  if (row.email && isPlaceholderContact(row.email)) {
    warnings.push("Email looked like a placeholder — kept blank");
  }
  if (!normalized.phone && !normalized.email) {
    warnings.push("No phone or email — import allowed but harder to contact");
  }

  const parsed = IMPORT_ROW_SCHEMA.safeParse(normalized);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      errors.push(issue.message);
    }
    return {
      rowIndex,
      data: normalized as ImportRow,
      status: "error",
      errors,
      warnings,
    };
  }

  return {
    rowIndex,
    data: parsed.data,
    status: warnings.length ? "warning" : "valid",
    errors,
    warnings,
  };
}

export function importRowToRawLead(row: ImportRow) {
  return {
    name: row.name,
    title: row.title,
    company: row.company,
    industry: row.industry,
    phone: row.phone,
    email: row.email,
    linkedinUrl: row.linkedinUrl,
    location: row.location,
    currentStatus: row.currentStatus,
    whatTheyAreLookingFor: row.whatTheyAreLookingFor,
    source: row.source,
    sourceUrl: null,
    sourceEvidenceText: row.notes
      ? `CSV/manual import: ${row.whatTheyAreLookingFor} (${row.notes})`
      : `CSV/manual import: ${row.whatTheyAreLookingFor}`,
    buyingIntentSignals: row.whatTheyAreLookingFor
      ? [{ label: "Course interest", evidence: row.whatTheyAreLookingFor, confidence: 0.7 }]
      : [],
  };
}
