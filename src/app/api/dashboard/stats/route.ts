import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { PipelineStage } from "@prisma/client";

export async function GET() {
  const now = new Date();
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);

  const [
    totalLeads,
    emailsFound,
    phonesFound,
    avgScore,
    highIntent,
    followUpsDue,
    callsDue,
    recentLists,
    highScoreLeads,
    followUpReminders,
    courseBreakdown,
  ] = await Promise.all([
    prisma.lead.count(),
    prisma.lead.count({ where: { email: { not: null } } }),
    prisma.lead.count({ where: { phone: { not: null } } }),
    prisma.lead.aggregate({ _avg: { aiScore: true } }),
    prisma.lead.count({ where: { aiScore: { gte: 8 } } }),
    prisma.followUpTask.count({
      where: { status: "pending", dueAt: { lte: now } },
    }),
    prisma.followUpTask.count({
      where: {
        status: "pending",
        title: { contains: "Call", mode: "insensitive" },
        dueAt: { lte: now },
      },
    }),
    prisma.leadList.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { _count: { select: { leads: true } } },
    }),
    prisma.lead.findMany({
      where: { aiScore: { gte: 8 } },
      orderBy: { aiScore: "desc" },
      take: 8,
      include: { courseMatch: true },
    }),
    prisma.followUpTask.findMany({
      where: { status: "pending", dueAt: { lte: now } },
      orderBy: { dueAt: "asc" },
      take: 8,
      include: { lead: true },
    }),
    prisma.lead.groupBy({
      by: ["courseMatchId"],
      _count: true,
      where: { courseMatchId: { not: null } },
    }),
  ]);

  const courses = await prisma.course.findMany();
  const courseMap = Object.fromEntries(courses.map((c) => [c.id, c.name]));

  return NextResponse.json({
    stats: {
      totalLeads,
      emailsFound,
      phonesFound,
      averageAiScore: Math.round((avgScore._avg.aiScore || 0) * 10) / 10,
      highIntentCount: highIntent,
      followUpsDueToday: followUpsDue,
      callsDueToday: callsDue,
    },
    recentLists,
    highScoreLeads,
    followUpReminders,
    courseBreakdown: courseBreakdown.map((item) => ({
      course: courseMap[item.courseMatchId || ""] || "Unknown",
      count: item._count,
    })),
  });
}
