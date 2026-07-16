import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { realLeadsFilter } from "@/lib/api/leads-query";

function startOfDay(date = new Date()) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export async function GET() {
  const now = new Date();
  const todayStart = startOfDay(now);
  const tomorrowStart = new Date(todayStart);
  tomorrowStart.setDate(tomorrowStart.getDate() + 1);

  const tasks = await prisma.followUpTask.findMany({
    where: { lead: realLeadsFilter },
    orderBy: { dueAt: "asc" },
    include: { lead: true, campaign: true },
  });

  const pending = tasks.filter((t) => t.status === "pending");
  const overdueTasks = pending.filter((t) => new Date(t.dueAt) < todayStart);
  const todayTasks = pending.filter((t) => {
    const due = new Date(t.dueAt);
    return due >= todayStart && due < tomorrowStart;
  });

  const leadsOverdue = new Set(overdueTasks.map((t) => t.leadId)).size;
  const leadsDueToday = new Set(todayTasks.map((t) => t.leadId)).size;
  const totalLeads = await prisma.lead.count({ where: realLeadsFilter });

  return NextResponse.json({
    tasks,
    stats: {
      totalLeads,
      leadsDueToday,
      leadsOverdue,
      openTasks: pending.length,
      tasksDueToday: todayTasks.length,
      tasksOverdue: overdueTasks.length,
      tasksDone: tasks.filter((t) => t.status === "done").length,
    },
  });
}
