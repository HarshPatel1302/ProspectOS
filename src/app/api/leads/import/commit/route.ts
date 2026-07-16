import { NextRequest, NextResponse } from "next/server";
import { normalizeImportRows } from "@/lib/csv/column-mapper";
import { importInboundLead } from "@/lib/pipeline/import-lead";
import { importRowToRawLead, validateImportRow } from "@/lib/validators/import-schema";
import { apiError } from "@/lib/api/leads-query";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const inputRows: Record<string, string>[] = body.rows || [];

    if (!Array.isArray(inputRows) || inputRows.length === 0) {
      return apiError("No rows to import");
    }

    const { format, rows } = normalizeImportRows(inputRows);
    const results = { created: 0, duplicates: 0, errors: [] as string[], format };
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

    return NextResponse.json({ ...results, leads });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Import failed";
    return apiError(message, 500);
  }
}
