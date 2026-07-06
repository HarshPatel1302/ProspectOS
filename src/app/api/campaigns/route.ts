import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const campaigns = await prisma.campaign.findMany({
    orderBy: { createdAt: "desc" },
    include: { course: true, leadList: true },
  });
  return NextResponse.json({ campaigns, message: "Full campaign builder coming in Phase 2" });
}

export async function POST(request: Request) {
  const body = await request.json();
  const campaign = await prisma.campaign.create({
    data: {
      name: body.name,
      leadListId: body.leadListId,
      courseId: body.courseId,
      dailyLimit: body.dailyLimit || 50,
      approvalRequired: true,
      sequenceJson: body.sequenceJson,
    },
  });
  return NextResponse.json({ campaign });
}
