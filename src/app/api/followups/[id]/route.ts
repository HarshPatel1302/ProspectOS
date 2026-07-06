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
    const status = body.status as TaskStatus;

    const task = await prisma.followUpTask.update({
      where: { id },
      data: { status },
    });

    if (status === TaskStatus.done && task.leadId) {
      await prisma.activity.create({
        data: {
          leadId: task.leadId,
          type: "follow_up_done",
          message: `Marked follow-up done: ${task.title}`,
        },
      });
    }

    return NextResponse.json({ task });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Update failed";
    return apiError(message, 500);
  }
}
