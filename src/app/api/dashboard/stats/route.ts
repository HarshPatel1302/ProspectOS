import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { PipelineStage } from "@prisma/client";
import { realLeadListsFilter, realLeadsFilter } from "@/lib/api/leads-query";

export async function GET() {
  const now = new Date();
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);
  const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  const contactedTodayFilter = {
    OR: [
      { lastContactedAt: { gte: startOfDay } },
      { pipelineStage: { in: [PipelineStage.Contacted, PipelineStage.FollowUp1, PipelineStage.FollowUp2, PipelineStage.Interested, PipelineStage.CallBooked, PipelineStage.Converted] } },
    ],
  };

  const [
    totalLeads,
    hotLeads,
    warmLeads,
    coldLeads,
    interestedLeads,
    convertedLeads,
    dncLeads,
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
    callNowLeads,
    whatsAppTodayLeads,
    newTodayLeads,
    overdueTasks,
  ] = await Promise.all([
    prisma.lead.count({ where: realLeadsFilter }),
    prisma.lead.count({ where: { ...realLeadsFilter, aiScore: { gte: 8 } } }),
    prisma.lead.count({ where: { ...realLeadsFilter, aiScore: { gte: 5, lte: 7 } } }),
    prisma.lead.count({ where: { ...realLeadsFilter, aiScore: { lt: 5 } } }),
    prisma.lead.count({ where: { ...realLeadsFilter, pipelineStage: PipelineStage.Interested } }),
    prisma.lead.count({ where: { ...realLeadsFilter, pipelineStage: PipelineStage.Converted } }),
    prisma.lead.count({
      where: {
        ...realLeadsFilter,
        OR: [{ doNotContact: true }, { pipelineStage: PipelineStage.DNC }],
      },
    }),
    prisma.lead.count({ where: { ...realLeadsFilter, email: { not: null } } }),
    prisma.lead.count({ where: { ...realLeadsFilter, phone: { not: null } } }),
    prisma.lead.aggregate({ where: realLeadsFilter, _avg: { aiScore: true } }),
    prisma.lead.count({ where: { ...realLeadsFilter, aiScore: { gte: 8 } } }),
    prisma.followUpTask.count({
      where: { status: "pending", dueAt: { lte: now }, lead: realLeadsFilter },
    }),
    prisma.followUpTask.count({
      where: {
        status: "pending",
        title: { contains: "Call", mode: "insensitive" },
        dueAt: { lte: now },
        lead: realLeadsFilter,
      },
    }),
    prisma.leadList.findMany({
      where: realLeadListsFilter,
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { _count: { select: { leads: true } } },
    }),
    prisma.lead.findMany({
      where: { ...realLeadsFilter, aiScore: { gte: 8 } },
      orderBy: { aiScore: "desc" },
      take: 8,
      include: { courseMatch: true },
    }),
    prisma.followUpTask.findMany({
      where: {
        status: "pending",
        dueAt: { lte: now },
        lead: realLeadsFilter,
      },
      orderBy: { dueAt: "asc" },
      take: 8,
      include: { lead: true },
    }),
    prisma.lead.groupBy({
      by: ["courseMatchId"],
      _count: true,
      where: { ...realLeadsFilter, courseMatchId: { not: null } },
    }),
    prisma.lead.findMany({
      where: {
        ...realLeadsFilter,
        aiScore: { gte: 8 },
        phone: { not: null },
        NOT: contactedTodayFilter,
        pipelineStage: { notIn: [PipelineStage.Converted, PipelineStage.DNC, PipelineStage.NotInterested] },
      },
      orderBy: { aiScore: "desc" },
      take: 10,
      include: { courseMatch: true },
    }),
    prisma.lead.findMany({
      where: {
        ...realLeadsFilter,
        aiScore: { gte: 5, lte: 7 },
        phone: { not: null },
        nextFollowUpAt: { lte: now },
      },
      orderBy: { nextFollowUpAt: "asc" },
      take: 10,
      include: { courseMatch: true },
    }),
    prisma.lead.findMany({
      where: {
        ...realLeadsFilter,
        createdAt: { gte: last24h },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { courseMatch: true },
    }),
    prisma.followUpTask.findMany({
      where: {
        status: "pending",
        dueAt: { lt: startOfDay },
        lead: realLeadsFilter,
      },
      orderBy: { dueAt: "asc" },
      take: 10,
      include: { lead: true },
    }),
  ]);

  const courses = await prisma.course.findMany();
  const courseMap = Object.fromEntries(courses.map((c) => [c.id, c.name]));

  return NextResponse.json({
    stats: {
      totalLeads,
      hotLeads,
      warmLeads,
      coldLeads,
      interestedLeads,
      convertedLeads,
      dncLeads,
      emailsFound,
      phonesFound,
      averageAiScore: Math.round((avgScore._avg.aiScore || 0) * 10) / 10,
      highIntentCount: highIntent,
      followUpsDueToday: followUpsDue,
      callsDueToday: callsDue,
    },
    todaysWork: {
      callNow: callNowLeads,
      whatsAppToday: whatsAppTodayLeads,
      newToday: newTodayLeads,
      overdue: overdueTasks,
    },
    recentLists,
    highScoreLeads,
    followUpReminders,
    courseBreakdown: courseBreakdown.map((item) => ({
      course: courseMap[item.courseMatchId || ""] || "Unknown",
      count: item._count,
    })),
    integrations: {
      database: !!process.env.DATABASE_URL,
      gemini: !!(process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY),
      claude: !!process.env.ANTHROPIC_API_KEY,
      tally: process.env.ENABLE_TALLY_WEBHOOK === "true",
    },
  });
}
