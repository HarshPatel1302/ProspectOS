import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { TaskStatus } from "@prisma/client";
import { apiError } from "@/lib/api/leads-query";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const updateData: { status?: TaskStatus; dueAt?: Date } = {};

    if (body.status) updateData.status = body.status as TaskStatus;
    if (body.dueAt) updateData.dueAt = new Date(body.dueAt);

    const task = await prisma.followUpTask.update({
      where: { id },
      data: updateData,
    });

    if (body.status === TaskStatus.done && task.leadId) {
      await prisma.lead.update({
        where: { id: task.leadId },
        data: { followUpCount: { increment: 1 } },
      });
      await prisma.activity.create({
        data: {
          leadId: task.leadId,
          type: "follow_up_done",
          message: `Marked follow-up done: ${task.title}`,
        },
      });
    }

    if (body.status === TaskStatus.skipped && task.leadId) {
      await prisma.activity.create({
        data: {
          leadId: task.leadId,
          type: "follow_up_skipped",
          message: `Skipped follow-up: ${task.title}`,
        },
      });
    }

    if (body.dueAt && task.leadId) {
      await prisma.lead.update({
        where: { id: task.leadId },
        data: { nextFollowUpAt: new Date(body.dueAt) },
      });
    }

    if (body.callNotes && task.leadId) {
      const lead = await prisma.lead.findUnique({ where: { id: task.leadId } });
      const existing = lead?.callNotes || "";
      const appended = existing
        ? `${existing}\n${body.callNotes}`
        : body.callNotes;
      await prisma.lead.update({
        where: { id: task.leadId },
        data: { callNotes: appended },
      });
    }

    return NextResponse.json({ task });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Update failed";
    return apiError(message, 500);
  }
}
