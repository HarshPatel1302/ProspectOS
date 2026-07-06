import { NextRequest, NextResponse } from "next/server";
import Papa from "papaparse";
import { CSV_IMPORT_COLUMNS } from "@/lib/csv";
import { importInboundLead } from "@/lib/pipeline/import-lead";
import { apiError } from "@/lib/api/leads-query";
import type { RawLead } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || typeof file === "string") {
      return apiError("CSV file is required");
    }

    const text = await file.text();
    const parsed = Papa.parse<Record<string, string>>(text, {
      header: true,
      skipEmptyLines: true,
    });

    if (parsed.errors.length > 0) {
      return apiError("Invalid CSV file", 400, parsed.errors);
    }

    const results: { created: number; duplicates: number; errors: string[] } = {
      created: 0,
      duplicates: 0,
      errors: [],
    };
    const leads = [];

    for (const row of parsed.data) {
      if (!row.name?.trim()) continue;

      const raw: RawLead = {
        name: row.name.trim(),
        phone: row.phone?.trim() || null,
        email: row.email?.trim() || null,
        linkedinUrl: row.linkedinUrl?.trim() || null,
        location: row.location?.trim() || null,
        currentStatus: row.currentStatus?.trim() || null,
        whatTheyAreLookingFor: row.whatTheyAreLookingFor?.trim() || null,
        source: row.source?.trim() || "csv_import",
        sourceUrl: null,
        sourceEvidenceText: `CSV import: ${row.whatTheyAreLookingFor || row.notes || "spreadsheet row"}`,
        buyingIntentSignals: row.whatTheyAreLookingFor
          ? [{ label: "Course interest", evidence: row.whatTheyAreLookingFor, confidence: 0.7 }]
          : [],
      };

      if (!raw.phone && !raw.email) {
        results.errors.push(`${raw.name}: missing phone and email`);
        continue;
      }

      try {
        const result = await importInboundLead({
          raw,
          notes: row.notes || undefined,
          leadListName: "CSV Import Leads",
        });
        if (result.duplicate) {
          results.duplicates += 1;
        } else {
          results.created += 1;
          leads.push(result.lead);
        }
      } catch (err) {
        results.errors.push(
          `${raw.name}: ${err instanceof Error ? err.message : "import failed"}`
        );
      }
    }

    return NextResponse.json({
      imported: results.created,
      duplicates: results.duplicates,
      errors: results.errors,
      columns: CSV_IMPORT_COLUMNS,
      leads,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "CSV import failed";
    return apiError(message, 500);
  }
}
