import { NextRequest, NextResponse } from "next/server";
import { rescoreLead } from "@/lib/pipeline/lead-pipeline";
import { apiError } from "@/lib/api/leads-query";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const lead = await rescoreLead(id);
    return NextResponse.json({ lead });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Scoring failed";
    return apiError(message, 500);
  }
}
