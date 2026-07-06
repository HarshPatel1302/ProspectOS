import { NextRequest, NextResponse } from "next/server";
import Papa from "papaparse";
import { prisma } from "@/lib/db/prisma";
import { CSV_IMPORT_COLUMNS } from "@/lib/csv";
import { PipelineStage } from "@prisma/client";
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

    const created = [];
    for (const row of parsed.data) {
      if (!row.name) continue;

      const lead = await prisma.lead.create({
        data: {
          name: row.name,
          phone: row.phone || null,
          email: row.email || null,
          linkedinUrl: row.linkedinUrl || null,
          location: row.location || null,
          currentStatus: row.currentStatus || null,
          whatTheyAreLookingFor: row.whatTheyAreLookingFor || null,
          source: row.source || "csv_import",
          notes: row.notes || null,
          pipelineStage: PipelineStage.New,
          emailStatus: row.email ? "Unverified" : "Missing",
          phoneStatus: row.phone ? "Unverified" : "Missing",
        },
      });
      created.push(lead);
    }

    return NextResponse.json({
      imported: created.length,
      columns: CSV_IMPORT_COLUMNS,
      leads: created,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "CSV import failed";
    return apiError(message, 500);
  }
}
