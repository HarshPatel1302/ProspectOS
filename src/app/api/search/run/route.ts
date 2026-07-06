import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getJobRunner } from "@/lib/jobs/runner";
import "@/lib/jobs/handlers";
import { searchRunRequestSchema } from "@/lib/validators/schemas";
import { apiError } from "@/lib/api/leads-query";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = searchRunRequestSchema.parse(body);

    const leadList = await prisma.leadList.create({
      data: {
        name: parsed.leadListName || `Search ${new Date().toLocaleDateString("en-IN")}`,
        prompt: parsed.prompt,
        searchPlanJson: parsed.searchPlan,
        location: parsed.settings?.location,
        source: parsed.settings?.source || "mock",
        status: "running",
      },
    });

    const result = await getJobRunner().enqueue("runLeadSearchJob", {
      leadListId: leadList.id,
      searchPlan: parsed.searchPlan,
      source: parsed.settings?.source || "mock",
    });

    const updatedList = await prisma.leadList.findUnique({
      where: { id: leadList.id },
      include: { _count: { select: { leads: true } } },
    });

    return NextResponse.json({
      jobId: result,
      leadList: updatedList,
      leadCount: updatedList?.totalLeads || 0,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Search run failed";
    return apiError(message, 500);
  }
}
