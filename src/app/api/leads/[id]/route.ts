import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { leadUpdateSchema } from "@/lib/validators/schemas";
import { PipelineStage } from "@prisma/client";
import { apiError } from "@/lib/api/leads-query";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const lead = await prisma.lead.findUnique({
    where: { id },
    include: {
      courseMatch: true,
      signals: { orderBy: { createdAt: "desc" } },
      outreachMessages: { orderBy: { createdAt: "desc" } },
      followUpTasks: { orderBy: { dueAt: "asc" } },
      activities: { orderBy: { createdAt: "desc" }, take: 50 },
    },
  });

  if (!lead) return apiError("Lead not found", 404);
  return NextResponse.json({ lead });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = leadUpdateSchema.parse(body);

    const lead = await prisma.lead.update({
      where: { id },
      data: {
        notes: parsed.notes,
        callNotes: parsed.callNotes,
        remarks: parsed.remarks,
        pipelineStage: parsed.pipelineStage as PipelineStage | undefined,
        nextFollowUpAt: parsed.nextFollowUpAt ? new Date(parsed.nextFollowUpAt) : undefined,
        doNotContact: parsed.doNotContact,
        unsubscribed: parsed.unsubscribed,
      },
    });

    await prisma.activity.create({
      data: {
        leadId: id,
        type: "lead_updated",
        message: "Lead updated from detail panel",
        metadataJson: parsed,
      },
    });

    return NextResponse.json({ lead });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Update failed";
    return apiError(message, 500);
  }
}
