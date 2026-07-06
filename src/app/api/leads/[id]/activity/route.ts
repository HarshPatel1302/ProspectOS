import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { apiError } from "@/lib/api/leads-query";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const type = body.type || "action";
    const message = body.message || type;

    const lead = await prisma.lead.findUnique({ where: { id } });
    if (!lead) return apiError("Lead not found", 404);

    const activity = await prisma.activity.create({
      data: {
        leadId: id,
        type,
        message,
        metadataJson: body.metadata || null,
      },
    });

    if (type === "whatsapp_clicked" || type === "call_clicked") {
      await prisma.lead.update({
        where: { id },
        data: { lastContactedAt: new Date() },
      });
    }

    return NextResponse.json({ activity });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to log activity";
    return apiError(message, 500);
  }
}
