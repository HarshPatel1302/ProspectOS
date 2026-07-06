import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { realLeadsFilter } from "@/lib/api/leads-query";

export async function GET() {
  const tasks = await prisma.followUpTask.findMany({
    where: { lead: realLeadsFilter },
    orderBy: { dueAt: "asc" },
    include: { lead: true, campaign: true },
  });
  return NextResponse.json({ tasks });
}
