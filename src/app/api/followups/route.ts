import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const tasks = await prisma.followUpTask.findMany({
    orderBy: { dueAt: "asc" },
    include: { lead: true, campaign: true },
  });
  return NextResponse.json({ tasks });
}
