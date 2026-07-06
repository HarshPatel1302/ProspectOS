import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { realLeadListsFilter } from "@/lib/api/leads-query";

export async function GET() {
  const lists = await prisma.leadList.findMany({
    where: realLeadListsFilter,
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { leads: true } },
      targetCourse: true,
    },
  });

  const enriched = await Promise.all(
    lists.map(async (list) => {
      const leads = await prisma.lead.groupBy({
        by: ["pipelineStage"],
        where: { leadListId: list.id },
        _count: true,
      });

      const scored = await prisma.lead.count({
        where: { leadListId: list.id, aiScore: { not: null } },
      });

      const contacted = await prisma.lead.count({
        where: {
          leadListId: list.id,
          pipelineStage: { in: ["Contacted", "FollowUp1", "FollowUp2", "Interested", "CallBooked", "Converted"] },
        },
      });

      return {
        ...list,
        counts: {
          total: list._count.leads,
          enriched: list._count.leads,
          scored,
          contacted,
          interested: leads.find((l) => l.pipelineStage === "Interested")?._count || 0,
        },
      };
    })
  );

  return NextResponse.json({ lists: enriched });
}

export async function POST(request: Request) {
  const body = await request.json();
  const list = await prisma.leadList.create({
    data: {
      name: body.name,
      prompt: body.prompt || "",
      location: body.location,
      source: body.source || "manual",
      status: "pending",
    },
  });
  return NextResponse.json({ list });
}
