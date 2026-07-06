import { NextRequest, NextResponse } from "next/server";
import { generateLeadOutreach } from "@/lib/pipeline/lead-pipeline";
import { apiError } from "@/lib/api/leads-query";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const messages = await generateLeadOutreach(id);
    return NextResponse.json({ messages });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Outreach generation failed";
    return apiError(message, 500);
  }
}
