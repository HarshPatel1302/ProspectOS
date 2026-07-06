import { prisma } from "@/lib/db/prisma";
import { OutreachChannel } from "@prisma/client";

export const FOLLOW_UP_SEQUENCE = [
  { day: 0, title: "Day 0: First contact", description: "Send intro message or make first call" },
  { day: 2, title: "Day 2: Follow-up check-in", description: "Check if they reviewed course details" },
  { day: 5, title: "Day 5: Benefits & placement", description: "Share projects, placement support, and practical learning" },
  { day: 10, title: "Day 10: Ask for call", description: "Offer free counselling call — morning or evening?" },
  { day: 15, title: "Day 15: Final follow-up", description: "Last gentle follow-up before marking cold" },
] as const;

export async function createFollowUpSequence(
  leadId: string,
  options?: { channel?: OutreachChannel; startDate?: Date }
) {
  const lead = await prisma.lead.findUnique({ where: { id: leadId } });
  if (!lead || lead.doNotContact || lead.unsubscribed) return [];

  const existing = await prisma.followUpTask.count({
    where: { leadId, title: { startsWith: "Day " } },
  });
  if (existing > 0) return [];

  const start = options?.startDate || new Date();
  const channel =
    options?.channel || (lead.phone || lead.whatsappNumber ? "whatsapp" : "email");

  const tasks = [];
  for (const step of FOLLOW_UP_SEQUENCE) {
    const dueAt = new Date(start);
    dueAt.setDate(dueAt.getDate() + step.day);
    const task = await prisma.followUpTask.create({
      data: {
        leadId,
        channel,
        title: step.title,
        description: step.description,
        dueAt,
      },
    });
    tasks.push(task);
  }

  const firstDue = new Date(start);
  firstDue.setDate(firstDue.getDate() + 2);
  await prisma.lead.update({
    where: { id: leadId },
    data: { nextFollowUpAt: firstDue },
  });

  return tasks;
}
