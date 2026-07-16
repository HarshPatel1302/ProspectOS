import { NextRequest, NextResponse } from "next/server";
import Papa from "papaparse";
import { normalizeImportRows } from "@/lib/csv/column-mapper";
import { validateImportRow } from "@/lib/validators/import-schema";
import { apiError } from "@/lib/api/leads-query";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const inputRows: Record<string, string>[] = body.rows || [];

    if (!Array.isArray(inputRows) || inputRows.length === 0) {
      return apiError("No rows to preview");
    }

    const { format, rows } = normalizeImportRows(inputRows);
    const results = rows.map((row, i) => validateImportRow(row, i + 1));
    const valid = results.filter((r) => r.status !== "error").length;
    const errors = results.filter((r) => r.status === "error").length;
    const warnings = results.filter((r) => r.status === "warning").length;

    return NextResponse.json({
      format,
      preview: results,
      summary: { total: results.length, valid, errors, warnings },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Preview failed";
    return apiError(message, 500);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!file || typeof file === "string") return apiError("CSV file is required");

    const text = await file.text();
    const parsed = Papa.parse<Record<string, string>>(text, {
      header: true,
      skipEmptyLines: true,
    });

    const { format, rows } = normalizeImportRows(parsed.data);
    const results = rows.map((row, i) => validateImportRow(row, i + 1));
    return NextResponse.json({
      format,
      preview: results,
      summary: {
        total: results.length,
        valid: results.filter((r) => r.status !== "error").length,
        errors: results.filter((r) => r.status === "error").length,
        warnings: results.filter((r) => r.status === "warning").length,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Preview failed";
    return apiError(message, 500);
  }
}
