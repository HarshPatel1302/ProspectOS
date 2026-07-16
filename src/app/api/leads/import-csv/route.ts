import { NextRequest, NextResponse } from "next/server";
import Papa from "papaparse";
import { CSV_IMPORT_COLUMNS } from "@/lib/csv";
import { normalizeImportRows } from "@/lib/csv/column-mapper";
import { importInboundLead } from "@/lib/pipeline/import-lead";
import { importRowToRawLead, validateImportRow } from "@/lib/validators/import-schema";
import { apiError } from "@/lib/api/leads-query";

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

    const { format, rows } = normalizeImportRows(parsed.data);

    const results: { created: number; duplicates: number; errors: string[]; format: string } = {
      created: 0,
      duplicates: 0,
      errors: [],
      format,
    };
    const leads = [];

    for (let i = 0; i < rows.length; i++) {
      const validation = validateImportRow(rows[i], i + 1);
      if (validation.status === "error") {
        results.errors.push(`Row ${i + 1}: ${validation.errors.join(", ")}`);
        continue;
      }

      try {
        const result = await importInboundLead({
          raw: importRowToRawLead(validation.data),
          notes: validation.data.notes || undefined,
          leadListName:
            format === "it_training_leads"
              ? "IT Training Leads India"
              : "CSV Import Leads",
        });
        if (result.duplicate) {
          results.duplicates += 1;
        } else {
          results.created += 1;
          leads.push(result.lead);
        }
      } catch (err) {
        results.errors.push(
          `Row ${i + 1}: ${err instanceof Error ? err.message : "import failed"}`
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
